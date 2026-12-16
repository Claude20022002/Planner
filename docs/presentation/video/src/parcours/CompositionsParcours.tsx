// Deux formats de rendu pour un seul montage du parcours étudiant.
import { Composition } from "remotion";
import { FPS } from "../theme";
import { ParcoursApplication } from "./ParcoursApplication";
import { mesurerParcours } from "./plans";

export const CompositionsParcours = () => (
  <>
    <Composition
      id="ParcoursApplication"
      component={ParcoursApplication}
      calculateMetadata={mesurerParcours}
      fps={FPS}
      width={1920}
      height={1080}
    />
    <Composition
      id="ParcoursApplicationVertical"
      component={ParcoursApplication}
      calculateMetadata={mesurerParcours}
      fps={FPS}
      width={1080}
      height={1920}
    />
  </>
);
