// Aster, © 2026 LoZazaMastro. GPL-3.0-or-later with the terms in NOTICE.md: keep this line.
import { t } from "../i18n";
import { useRuntimeMode } from "../runtimeMode";
import { requestShellPowerAction } from "../shellPower";
import { ActionConfirmation } from "./ActionConfirmation";

export const SYSTEM_POWER_ACTIONS = {
  sleep: { id: "system-sleep", label: "Sleep", title: "Put the PC to sleep?", confirm: "Sleep",
    description: "The PC goes to sleep. When it wakes, Aster is where you left it.", icon: "moon" },
  restart: { id: "system-restart", label: "Restart the system", title: "Restart the system?", confirm: "Restart",
    description: "Restart Windows after saving Aster’s settings.", icon: "rotate-clockwise" },
  shutdown: { id: "system-shutdown", label: "Shut down the system", title: "Shut down the system?", confirm: "Power off",
    description: "Shut down Windows after saving Aster’s settings.", icon: "power" },
  quit: { id: "system-quit", label: "Quit Aster", title: "Quit Aster?", confirm: "Exit",
    description: "Close Aster and leave Windows running.", icon: "logout" },
} as const;

export type SystemPowerAction = keyof typeof SYSTEM_POWER_ACTIONS;

/** The same place in every menu: a PC that can hibernate does that, any other sleeps. */
const HIBERNATE = { ...SYSTEM_POWER_ACTIONS.sleep, label: "Hibernate", title: "Hibernate the PC?", confirm: "Hibernate",
  description: "The PC saves everything you have open, your game included, and turns off. Turn it back on and you pick up where you left off." } as const;

export function useSystemPowerActions() {
  const hibernates = useRuntimeMode((state) => !!state.mode?.hibernates);
  return hibernates ? { ...SYSTEM_POWER_ACTIONS, sleep: HIBERNATE } : SYSTEM_POWER_ACTIONS;
}

export function ShellPowerConfirmation({ action, close, onConfirm, priority }: {
  action: SystemPowerAction; close: () => void; onConfirm?: () => void; priority: number;
}) {
  const copy = useSystemPowerActions()[action];
  return <ActionConfirmation title={t(copy.title)} confirmLabel={t(copy.confirm)} danger={action !== "sleep"} showCancel priority={priority}
    description={t(copy.description)}
    close={close} confirm={() => { close(); onConfirm?.(); requestShellPowerAction(action); }} />;
}
