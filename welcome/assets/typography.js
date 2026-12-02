(()=>{
 const words=[...new Set(window.WRBTYPO_WORDS||[])].sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
 const pattern=new RegExp('(?<![\\p{L}\\p{N}_])('+words.join('|')+')[ \\t\\r\\n]+(?=[\\p{L}\\p{N}«„"\'(])','giu');
 const skip='script,style,pre,code,textarea,svg,[contenteditable="true"],[data-no-typography]';
 const text=value=>value.replace(pattern,(_,word)=>word.replaceAll(' ','\u00a0')+'\u00a0');
 function node(n){if(!n.parentElement||n.parentElement.closest(skip))return;const value=text(n.nodeValue);if(value!==n.nodeValue)n.nodeValue=value;}
 function apply(root){if(root.nodeType===Node.TEXT_NODE)return node(root);if(root.nodeType!==Node.ELEMENT_NODE||root.closest(skip))return;const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=walk.nextNode())node(n);}
 apply(document.body);let scheduled=false;const pending=new Set();
 new MutationObserver(records=>{for(const r of records){if(r.type==='characterData')pending.add(r.target);else r.addedNodes.forEach(n=>pending.add(n));}if(!scheduled){scheduled=true;requestAnimationFrame(()=>{for(const n of pending)if(n.isConnected)apply(n);pending.clear();scheduled=false;});}}).observe(document.body,{subtree:true,childList:true,characterData:true});
 window.WRBTYPO={text,apply};
})();
