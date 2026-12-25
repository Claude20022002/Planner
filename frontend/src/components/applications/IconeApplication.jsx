/** Icônes Lucide de l'en-tête du menu, une par application (ADM-01 lot d). Les icônes animées restent sur le lanceur. */
import {
  Backpack, BookText, Calculator, CalendarDays, ClipboardCheck, DoorOpen, Eye, FolderOpen, Gauge, GraduationCap,
  Presentation, ShieldCheck,
} from 'lucide-react';

const ICONES = {
  systeme: ShieldCheck,
  direction: Gauge,
  scolarite: FolderOpen,
  pedagogie: GraduationCap,
  planification: CalendarDays,
  salles: DoorOpen,
  comptabilite: Calculator,
  enseignant: Presentation,
  bibliotheque: BookText,
  etudiant: Backpack,
  vie_scolaire: ClipboardCheck,
  observation: Eye,
};

export default function IconeApplication({ nom }) {
  const Icone = ICONES[nom] ?? CalendarDays;
  return <Icone aria-hidden focusable="false" size={22} strokeWidth={1.8} />;
}
