import Image from "next/image";
import { FairyLights } from "./decor";

/**
 * A Basque cheesecake slice drawn in 3D with plain CSS (no images, no WebGL):
 * a caramelized top, creamy cut sides, a biscuit crust and a grey stoneware plate
 * like the ones at the café. Size it with font-size (1em = 16px → 160px wide).
 */
export function Slice3D({ className = "" }: { className?: string }) {
  return (
    <div className={`slice-stage ${className}`} aria-hidden="true">
      <div className="slice-tilt">
        <div className="slice-plate" />
        <div className="slice-spin">
          <div className="slice">
            <i className="sf sf-top" />
            <i className="sf sf-bottom" />
            <i className="sf sf-back" />
            <i className="sf sf-left" />
            <i className="sf sf-right" />
          </div>
        </div>
      </div>
      <div className="slice-shadow" />
    </div>
  );
}

/**
 * Opening screen: the 3D slice, the gold logo and a loading bar. Shown once per visit
 * (per browser tab session), for about 1.4 seconds or until the page has loaded, and
 * never longer than 3 seconds. Tap anywhere to skip. A tiny script in the root layout
 * (OPENING_SCRIPT) handles timing and the mouse tilt; the CSS hides it even without JS.
 */
export function Opening() {
  return (
    <div className="opening" aria-hidden="true">
      <FairyLights drape className="absolute inset-x-0 top-0 opacity-90" swags={5} />
      <div className="opening-inner">
        <Slice3D className="opening-slice" />
        <Image src="/images/logo-ich.webp" alt="" width={640} height={194} priority sizes="280px" className="opening-logo" />
        <div className="opening-bar">
          <i />
        </div>
        <span className="opening-hint">Tap to skip</span>
      </div>
    </div>
  );
}

export const OPENING_SCRIPT = `(function(){var d=document.documentElement;try{if(sessionStorage.getItem('ich_open')){d.classList.add('intro-skip');return}}catch(e){}
var t0=Date.now(),done=false;
function mv(e){d.style.setProperty('--px',(e.clientX/innerWidth-.5).toFixed(3));d.style.setProperty('--py',(e.clientY/innerHeight-.5).toFixed(3))}
function end(){if(done)return;done=true;d.classList.add('intro-done');try{if(document.querySelector('.opening'))sessionStorage.setItem('ich_open','1')}catch(e){}setTimeout(function(){removeEventListener('pointermove',mv);d.style.removeProperty('--px');d.style.removeProperty('--py')},800)}
addEventListener('pointermove',mv,{passive:true});
addEventListener('load',function(){setTimeout(end,Math.max(0,1400-(Date.now()-t0)))});
setTimeout(end,3000);
document.addEventListener('pointerdown',function(e){if(e.target&&e.target.closest&&e.target.closest('.opening'))end()})})();`;
