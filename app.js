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

const chevronCues = new WeakMap();
function previewChevron(summary) {
  if (reducedMotion.matches || !summary.animate || summary.parentElement.open) return;
  if (chevronCues.get(summary)?.playState === 'running') return;

  const tilt = 'translateY(3px) rotate(-65deg)';
  const cue = summary.querySelector('.work-indicator').animate([
    { transform: 'none' },
    { transform: tilt, offset: .44 },
    { transform: tilt, offset: .56 },
    { transform: 'none' }
  ], { duration: 720, easing: 'ease-in-out' });
  chevronCues.set(summary, cue);
}

// On touch screens the first chevron can also hint at the interaction on arrival.
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const groups = '#publications, #collaborations';
  const cueObserver = new IntersectionObserver(entries => {
    for (const {target, intersectionRatio} of entries) {
      if (intersectionRatio < .6) continue;
      cueObserver.unobserve(target);
      const section = target.closest(groups);
      if (!section.querySelector('.work-disclosure[open]')) previewChevron(target);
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
  let animation;

  summary.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') previewChevron(summary);
  });

  summary.addEventListener('click', event => {
    chevronCues.get(summary)?.cancel();
    if (reducedMotion.matches || !content.animate) return;
    event.preventDefault();

    // Reverse from the current height if the reader clicks again mid-transition.
    if (animation) {
      details.classList.toggle('closing');
      animation.reverse();
      return;
    }

    // Keep the native disclosure open while its contents slide closed.
    const closing = details.open;
    details.classList.toggle('closing', closing);
    details.open = true;
    const height = content.getBoundingClientRect().height;
    const paddingTop = getComputedStyle(content).paddingTop;
    animation = content.animate([
      { height: '0px', paddingTop: '0px', opacity: 0, overflow: 'hidden' },
      { height: height + 'px', paddingTop, opacity: 1, overflow: 'hidden' }
    ], {
      duration: 260,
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
