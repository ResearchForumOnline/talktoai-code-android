(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const quick = byId('get-apk');
  const info = byId('download-status');
  const picker = byId('local-file');
  const report = byId('local-result');
  const compact = quick.dataset;
  const full = byId('offline-apk').dataset;
  const releases = [
    {size: Number(compact.bytes), hash: compact.hash, label: 'Agent Zero 1.8 for ARM64'},
    {size: Number(full.bytes), hash: full.hash, label: 'Agent Zero 1.8 with the offline model'},
    {size: 23548712, hash: '76554d70fd5a985622b4745b43c9f06865a1da095087eaaa611fb020f670de3c', label: 'Agent Zero 1.7 for ARM64'},
    {size: 159611142, hash: '7741016eb7a2370e74ef21ec4c88360dc22c4349f601b3e6780d69cf8b3da079', label: 'Agent Zero 1.7 with the offline model'},
    {size: 203299374, hash: '5b0dbb1b0060b38305ae7ebf310841915fef60274dcb082a805ed569a397ef1b', label: 'Agent Zero 1.6'}
  ];
  if (!window.crypto || !window.crypto.subtle || !window.fetch || !window.Blob || !Blob.prototype.arrayBuffer) {
    report.textContent = 'Use a current browser for local file checks. The SHA-256 values are listed below.';
    picker.disabled = true;
    return;
  }
  const digest = async bytes => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
    byte => byte.toString(16).padStart(2, '0')).join('');
  let downloading = false;
  quick.addEventListener('click', async e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (downloading) return;
    downloading = true;
    quick.setAttribute('aria-busy', 'true');
    info.dataset.state = '';
    info.textContent = 'Downloading the signed APK…';
    let files = [];
    const cancel = new AbortController();
    const timeout = setTimeout(() => cancel.abort(), 180000);
    try {
      const parts = compact.parts.split(',');
      for (const [index, name] of parts.entries()) {
        const response = await fetch('/' + name, {cache: 'no-store', credentials: 'omit', signal: cancel.signal});
        if (!response.ok) throw new Error('Download failed');
        const part = await response.blob();
        if (!part.size || part.size > Number(compact.bytes)) throw new Error('Wrong length');
        files.push(part);
        if (parts.length > 1) info.textContent = 'Downloaded ' + (index + 1) + ' of ' + parts.length + ' parts…';
      }
      const file = new Blob(files, {type: 'application/vnd.android.package-archive'});
      info.textContent = 'Checking the complete file…';
      if (file.size !== Number(compact.bytes) || await digest(await file.arrayBuffer()) !== compact.hash) throw new Error('Wrong checksum');
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Agent-Zero-Android-1.8-arm64.apk';
      link.textContent = 'Save the verified APK';
      info.textContent = 'Verified before saving. Open the APK in Downloads. ';
      info.appendChild(link);
      link.click();
      setTimeout(() => {
        URL.revokeObjectURL(url);
        if (link.isConnected) link.remove();
      }, 180000);
    } catch (_) {
      info.dataset.state = 'error';
      info.replaceChildren('Could not verify this download. No APK was saved. Try again or use the ');
      const fallback = document.createElement('a');
      fallback.href = quick.href;
      fallback.textContent = 'GitHub mirror';
      info.append(fallback, ' and check your saved file below.');
    } finally {
      files = [];
      clearTimeout(timeout);
      downloading = false;
      quick.removeAttribute('aria-busy');
    }
  });
  picker.addEventListener('change', async () => {
    const file = picker.files[0];
    if (!file) return;
    picker.disabled = true;
    report.dataset.state = '';
    try {
      const candidates = releases.filter(entry => entry.size === file.size);
      if (!candidates.length) {
        report.dataset.state = 'error';
        report.textContent = 'Unexpected file size. Choose the complete 1.6, 1.7 or 1.8 APK. Download it again if the file is incomplete.';
        return;
      }
      report.textContent = 'Checking ' + file.name + ' on this device…';
      const hash = await digest(await file.arrayBuffer());
      const ref = candidates.find(entry => entry.hash === hash);
      report.dataset.state = ref ? 'ok' : 'error';
      report.textContent = ref ? 'Verified. This file matches ' + ref.label + '.' :
        'This file differs from the signed release. Do not install it. Keep the app already on your phone and download a fresh copy.';
    } catch (_) {
      report.dataset.state = 'error';
      report.textContent = 'This browser could not check the file. Try the smaller download or compare the SHA-256 value manually.';
    } finally {
      picker.value = '';
      picker.disabled = false;
    }
  });
})();
