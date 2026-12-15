/* Galeria no mar: revezamento das fotos nas polaroides. Só a lógica (sem DOM), testada em tests/galeria.test.html.
   Cada polaroide troca a cada SWAP_MS enquanto está ativa (visível, sem mouse/foco, visualizador fechado),
   no máximo uma troca por tick, e a mesma foto nunca aparece em duas polaroides. */
(function(){
  const SWAP_MS=5000;

  /* fotos iniciais: as primeiras do acervo, uma por polaroide */
  function initialPhotos(slots,poolSize){ return Array.from({length:Math.min(slots,poolSize)},(_,i)=>i); }

  /* próxima foto depois de `current` (circular) que nenhuma polaroide está mostrando; se não houver, fica a mesma */
  function nextPhoto(current,shown,poolSize){
    for(let k=1;k<poolSize;k++){ const n=(current+k)%poolSize; if(!shown.includes(n)) return n; }
    return current;
  }

  function createRotator({slots,poolSize,isActive,onSwap,now=()=>performance.now()}){
    const photos=initialPhotos(slots,poolSize);
    /* relógios defasados: a polaroide i já "esperou" i/slots de um ciclo, assim as trocas não coincidem */
    const t0=now(), since=photos.map((_,i)=>t0-i*SWAP_MS/slots);
    return {
      tick(){
        const t=now(); let swapped=false;
        for(let s=0;s<photos.length;s++){
          if(!isActive(s)){ since[s]=t; continue; }   /* fora da tela, sob o mouse etc.: recomeça a contar ao voltar */
          if(swapped||t-since[s]<SWAP_MS) continue;
          const n=nextPhoto(photos[s],photos,poolSize);
          since[s]=t; swapped=true;
          if(n!==photos[s]){ photos[s]=n; onSwap(s,n); }
        }
      },
      shown(){ return photos.slice(); },
      /* o visualizador escolheu `photo` para a polaroide `slot`: só aceita se nenhuma outra a mostra */
      set(slot,photo){
        since[slot]=now();
        if(photos.some((p,i)=>i!==slot&&p===photo)) return false;
        photos[slot]=photo; return true;
      },
      hold(slot){ since[slot]=now(); }
    };
  }

  window.Galeria={SWAP_MS,initialPhotos,nextPhoto,createRotator};
})();
