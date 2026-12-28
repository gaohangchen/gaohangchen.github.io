const languageButton = document.getElementById('language-toggle');
const cvDownload = document.getElementById('cv-download');
const translated = document.querySelectorAll('[data-en][data-zh]');
let language = 'en';
try { language = localStorage.getItem('gc-language') || 'en'; } catch {}
if (!['en','zh'].includes(language)) language = 'en';
function setLanguage(next) {
  language = next;
  document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en';
  translated.forEach(element => { element.textContent = element.dataset[next]; });
  const chinese = next === 'zh';
  cvDownload.setAttribute('href', chinese ? cvDownload.dataset.cvZh : cvDownload.dataset.cvEn);
  cvDownload.setAttribute('download', chinese ? 'CHEN-Gaohang-CV-zh.pdf' : 'CHEN-Gaohang-CV-en.pdf');
  cvDownload.setAttribute('hreflang', chinese ? 'zh-CN' : 'en');
  cvDownload.setAttribute('aria-label', chinese ? '下载中文简历（PDF）' : 'Download English CV (PDF)');
  languageButton.textContent = next === 'en' ? '中文' : 'EN';
  languageButton.setAttribute('aria-label', next === 'en' ? 'Switch to Chinese' : '切换为英文');
  document.getElementById('close-citation').setAttribute('aria-label',next === 'en' ? 'Close citation' : '关闭引用');
  try { localStorage.setItem('gc-language',next); } catch {}
}
languageButton.addEventListener('click',() => setLanguage(language === 'en' ? 'zh' : 'en'));
setLanguage(language);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const disclosureDuration = 260;
const chevronAnimations = new WeakMap();

function animateChevron(indicator, frames, duration) {
  // Ease each leg separately so the chevron slows at each change of direction.
  const motion = indicator.animate(
    frames.map(frame => ({ ...frame, easing: 'ease-in-out' })),
    { duration }
  );
  chevronAnimations.set(indicator, motion);
}

function previewChevron(summary) {
  const indicator = summary.querySelector('.work-indicator');
  if (reducedMotion.matches || !indicator.animate || summary.parentElement.open) return;
  if (chevronAnimations.get(indicator)?.playState === 'running') return;

  const tilt = 'translateY(3px) rotate(-65deg)';
  const rebound = 'translateY(1px) rotate(-25deg)';
  animateChevron(indicator, [
    { transform: 'none' },
    { transform: tilt, offset: .27 },
    { transform: tilt, offset: .34 },
    { transform: rebound, offset: .5 },
    { transform: tilt, offset: .66 },
    { transform: tilt, offset: .73 },
    { transform: 'none' }
  ], 720);
}

// On touch screens the first chevron can also hint at the interaction on arrival.
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const groups = '#publications, #collaborations';
  const cueObserver = new IntersectionObserver(entries => {
    for (const {target, intersectionRatio} of entries) {
      if (intersectionRatio < .6) continue;
      cueObserver.unobserve(target);
      const section = target.closest(groups);
      if (!target.matches(':hover') && !section.querySelector('.work-disclosure[open]')) previewChevron(target);
    }
  }, { threshold: .6 });
  document.querySelectorAll(groups).forEach(section => {
    const firstSummary = section.querySelector('.work-disclosure > summary');
    if (firstSummary) cueObserver.observe(firstSummary);
  });
}

document.querySelectorAll('.work-disclosure').forEach(details => {
  const summary = details.querySelector('summary');
  const content = details.querySelector('.work-content');
  const indicator = summary.querySelector('.work-indicator');
  let animation;

  // Start the cue only after the text settles, never on the return trip.
  summary.querySelector('.work-summary-text').addEventListener('transitionend', event => {
    if (event.propertyName === 'translate' && summary.matches(':hover')) previewChevron(summary);
  });

  summary.addEventListener('pointerleave', event => {
    const cue = chevronAnimations.get(indicator);
    if (event.pointerType !== 'mouse' || details.open || cue?.playState !== 'running') return;

    const from = getComputedStyle(indicator).transform;
    cue.cancel();
    if (!reducedMotion.matches) {
      animateChevron(indicator, [{ transform: from }, { transform: 'none' }], 150);
    }
  });

  summary.addEventListener('click', event => {
    // Capture the visible angle and offset before interrupting a cue or a toggle.
    const from = getComputedStyle(indicator).transform;
    chevronAnimations.get(indicator)?.cancel();
    if (reducedMotion.matches || !content.animate) return;
    event.preventDefault();

    // Keep the disclosure open until closing finishes. CSS defines the target angle.
    const closing = animation ? !details.classList.contains('closing') : details.open;
    details.classList.toggle('closing', closing);
    details.open = true;
    const to = getComputedStyle(indicator).transform;
    animateChevron(indicator, [{ transform: from }, { transform: to }], disclosureDuration);

    if (animation) {
      animation.reverse();
      return;
    }

    const height = content.getBoundingClientRect().height;
    const paddingTop = getComputedStyle(content).paddingTop;
    animation = content.animate([
      { height: '0px', paddingTop: '0px', opacity: 0, overflow: 'hidden' },
      { height: height + 'px', paddingTop, opacity: 1, overflow: 'hidden' }
    ], {
      duration: disclosureDuration,
      easing: 'ease-in-out',
      direction: closing ? 'reverse' : 'normal'
    });
    animation.onfinish = () => {
      details.open = !details.classList.contains('closing');
      details.classList.remove('closing');
      animation = null;
    };
  });
});

const citations = {
  sidecar: `@article{chen2026structure,
  title = {A Structure-Informed Framework for Solving Time-Dependent Partial Differential Equations with Neural Networks},
  author = {Chen, Gaohang and Ju, Lili and Qiao, Zhonghua},
  journal = {Numerical Methods for Partial Differential Equations},
  volume = {42},
  number = {4},
  pages = {e70133},
  year = {2026},
  doi = {10.1002/num.70133}
}`,
  act: `@inproceedings{liu2026adaptive,
  title = {Adaptive Coordinate Transforms for Neural Operators},
  author = {Liu, Chaoyu and Li, Zhonghao and Chen, Gaohang and Shumaylov, Zakhar and Deng, Zhongying and Zhang, Qian and Qiao, Zhonghua and Sch{\\"o}nlieb, Carola-Bibiane},
  booktitle = {Advances in Neural Information Processing Systems (NeurIPS)},
  year = {2026},
  eprint = {2605.06203},
  archivePrefix = {arXiv},
  primaryClass = {cs.CE},
  url = {https://arxiv.org/abs/2605.06203}
}`,
  permutation: `@article{cai2025permutation,
  title = {Neural Networks Trained by Weight Permutation Are Universal Approximators},
  author = {Cai, Yongqiang and Chen, Gaohang and Qiao, Zhonghua},
  journal = {Neural Networks},
  volume = {187},
  pages = {107277},
  year = {2025},
  doi = {10.1016/j.neunet.2025.107277}
}`,
  polymer: `@article{chen2021stress,
  title = {The Stress Deformation Response Influenced by the Chain Rigidity for Mesostructures in Diblock Copolymers},
  author = {Chen, Gaohang and Zhang, Hui and Lu, Teng and Jiang, Ying},
  journal = {Physical Chemistry Chemical Physics},
  volume = {23},
  number = {40},
  pages = {22992--23004},
  year = {2021},
  doi = {10.1039/D1CP03159G}
}`
};
const dialog = document.getElementById('citation-dialog');
const citationCode = document.getElementById('citation-code');
document.querySelectorAll('[data-cite]').forEach(button => button.addEventListener('click',() => {
  citationCode.textContent = citations[button.dataset.cite];
  dialog.showModal();
}));
document.getElementById('close-citation').addEventListener('click',() => dialog.close());
dialog.addEventListener('click',event => {
  const rect = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
});
let statusTimeout;
function notify(message) {
  const status = document.getElementById('status');
  status.textContent = message;
  status.classList.add('visible');
  clearTimeout(statusTimeout);
  statusTimeout = setTimeout(() => status.classList.remove('visible'),2400);
}
document.getElementById('copy-citation').addEventListener('click',async () => {
  let copied = false;
  try { await navigator.clipboard.writeText(citationCode.textContent); copied = true; } catch {
    const text = document.createElement('textarea');
    text.value = citationCode.textContent;
    text.style.position = 'fixed';text.style.opacity = '0';
    dialog.append(text);text.select();
    try { copied = document.execCommand('copy'); } catch {}
    text.remove();
  }
  notify(copied ? (language === 'zh' ? '引用已复制' : 'Citation copied') : (language === 'zh' ? '请选中文字并复制' : 'Please select the citation and copy it'));
});
