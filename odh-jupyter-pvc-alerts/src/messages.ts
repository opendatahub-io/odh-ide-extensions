import { Dialog, showDialog } from '@jupyterlab/apputils';
import { nullTranslator, TranslationBundle } from '@jupyterlab/translation';

import { IStorageUsage } from './handler';

/** Keep the toast short; cleanup advice and the path belong in the help dialog. */
export function storageWarning(
  usage: IStorageUsage,
  trans: TranslationBundle = nullTranslator.load('odh_jupyter_pvc_alerts')
): string {
  const percent = usage.usagePercent.toLocaleString(undefined, {
    maximumFractionDigits: 1
  });
  return trans.__(
    'Notebook storage: %1% used (%2 available). You might not be able to save your work if storage fills up.',
    percent,
    formatBytes(usage.availableBytes, trans)
  );
}

export async function showStorageHelp(
  path: string,
  trans: TranslationBundle = nullTranslator.load('odh_jupyter_pvc_alerts')
): Promise<void> {
  await showDialog({
    title: trans.__('How to free up notebook storage'),
    body: trans.__(
      'Use the file browser to delete files you no longer need, then empty Trash to free space. Save anything important elsewhere before you empty Trash; you can\'t undo emptying Trash. To keep your files instead of deleting them, contact your administrator about additional storage. Storage location: %1. The storage limit applies to all files at %1, not only files in this project.',
      path
    ),
    buttons: [Dialog.okButton({ label: trans.__('Close') })]
  });
}

function formatBytes(bytes: number, trans: TranslationBundle): string {
  const units = ['bytes', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB'];
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit++;
  }
  const amount = size.toLocaleString(undefined, { maximumFractionDigits: 1 });
  // _n supplies the raw count as %1; %2 keeps the locale-formatted number.
  return unit === 0
    ? trans._n('%2 byte', '%2 bytes', bytes, amount)
    : trans.__('%1 %2', amount, units[unit]);
}
