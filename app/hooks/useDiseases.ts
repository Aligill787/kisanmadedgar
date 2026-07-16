import { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';
import { diseaseDatabase, Disease } from '../../src/data/diseaseDatabase';

// The canonical set of 60 disease IDs in the local static database.
// Any Firestore document whose id is NOT in this set is a custom/admin-only entry
// and should NOT be shown in the mobile app.
const KNOWN_IDS = new Set(diseaseDatabase.map((d) => d.id));

export function useDiseases() {
  // Start immediately with the local static data — no loading flash.
  const [diseases, setDiseases] = useState<Disease[]>(diseaseDatabase);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'diseases'),
      (snapshot) => {
        if (snapshot.empty) {
          // Firestore is empty — keep local static data as-is.
          setDiseases(diseaseDatabase);
          return;
        }

        // Build a map of Firestore text overrides keyed by disease id.
        // We only accept overrides for the 60 known disease IDs.
        const overrides = new Map<string, Partial<Disease>>();

        snapshot.docs.forEach((doc) => {
          const data = doc.data();
          const id = String(data.id || doc.id || '');
          if (!id || !KNOWN_IDS.has(id)) return; // skip unknown/custom diseases

          const override: Partial<Disease> = {};

          // Only override text fields; images stay as local bundled assets.
          if (data.nameEnglish) override.nameEnglish = data.nameEnglish;
          if (data.nameUrdu)    override.nameUrdu    = data.nameUrdu;
          if (data.causalOrganism) override.causalOrganism = data.causalOrganism;
          if (data.causalOrganismUrdu) override.causalOrganismUrdu = data.causalOrganismUrdu;
          if (data.yieldLoss)    override.yieldLoss    = data.yieldLoss;
          if (data.yieldLossUrdu) override.yieldLossUrdu = data.yieldLossUrdu;
          if (data.organicRemedy) override.organicRemedy = data.organicRemedy;
          if (data.organicRemedyUrdu) override.organicRemedyUrdu = data.organicRemedyUrdu;

          if (Array.isArray(data.symptoms) && data.symptoms.length > 0)
            override.symptoms = data.symptoms;
          if (Array.isArray(data.symptomsUrdu) && data.symptomsUrdu.length > 0)
            override.symptomsUrdu = data.symptomsUrdu;
          if (Array.isArray(data.preventionTips) && data.preventionTips.length > 0)
            override.preventionTips = data.preventionTips;
          if (Array.isArray(data.preventionTipsUrdu) && data.preventionTipsUrdu.length > 0)
            override.preventionTipsUrdu = data.preventionTipsUrdu;
          if (Array.isArray(data.chemicalSolutions) && data.chemicalSolutions.length > 0)
            override.chemicalSolutions = data.chemicalSolutions;

          overrides.set(id, override);
        });

        // Merge overrides onto the local static diseases (which have bundled images).
        const merged = diseaseDatabase.map((local) => {
          const remote = overrides.get(local.id);
          if (!remote) return local; // no remote data for this disease
          return { ...local, ...remote }; // local image is preserved; text may be updated
        });

        setDiseases(merged);
      },
      (error) => {
        console.warn('Firestore disease sync error — using static data:', error);
        setDiseases(diseaseDatabase);
      }
    );

    return () => unsubscribe();
  }, []);

  return { diseases };
}
