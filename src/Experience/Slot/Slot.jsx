*** Begin Patch
*** Update File: src/Experience/Slot/Slot.jsx
@@
 import { useThresholdFade, smoothstep } from '../useThresholdFade.js';
+import SessionJourney from './SessionJourney.jsx';
@@
         <Placa id="formato" on={actual === 'formato'} wide={buscando && origen === 'directo'}>
           <div className="tr__qs">
+            <SessionJourney />
             <section className="tr__monthly" aria-labelledby="tr-monthly-h">
*** End Patch