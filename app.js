(() => {
  const STOPWORDS = new Set([
    'a','about','above','across','after','afterwards','again','against','all','almost','alone','along',
    'already','also','although','always','am','among','amongst','amoungst','amount','an','and','another',
    'any','anyhow','anyone','anything','anyway','anywhere','are','around','as','at','back','be','became',
    'because','become','becomes','becoming','been','before','beforehand','behind','being','below','beside',
    'besides','between','beyond','bill','both','bottom','but','by','call','can','cannot','cant','co','con',
    'could','couldnt','cry','de','describe','detail','do','done','down','due','during','each','eg','eight',
    'either','eleven','else','elsewhere','empty','enough','etc','even','ever','every','everyone','everything',
    'everywhere','except','few','fifteen','fifty','fill','find','fire','first','five','for','former',
    'formerly','forty','found','four','from','front','full','further','get','give','go','had','has','hasnt',
    'have','he','hence','her','here','hereafter','hereby','herein','hereupon','hers','herself','him',
    'himself','his','how','however','hundred','i','ie','if','in','inc','indeed','interest','into','is','it',
    'its','itself','keep','last','latter','latterly','least','less','ltd','made','many','may','me',
    'meanwhile','might','mill','mine','more','moreover','most','mostly','move','much','must','my','myself',
    'name','namely','neither','never','nevertheless','next','nine','no','nobody','none','noone','nor','not',
    'nothing','now','nowhere','of','off','often','on','once','one','only','onto','or','other','others',
    'otherwise','our','ours','ourselves','out','over','own','part','per','perhaps','please','put','rather',
    're','same','see','seem','seemed','seeming','seems','serious','several','she','should','show','side',
    'since','sincere','six','sixty','so','some','somehow','someone','something','sometime','sometimes',
    'somewhere','still','such','system','take','ten','than','that','the','their','them','themselves','then',
    'thence','there','thereafter','thereby','therefore','therein','thereupon','these','they','thick','thin',
    'third','this','those','though','three','through','throughout','thru','thus','to','together','too','top',
    'toward','towards','twelve','twenty','two','un','under','until','up','upon','us','very','via','was','we',
    'well','were','what','whatever','when','whence','whenever','where','whereafter','whereas','whereby',
    'wherein','whereupon','wherever','whether','which','while','whither','who','whoever','whole','whom',
    'whose','why','will','with','within','without','would','yet','you','your','yours','yourself','yourselves'
  ]);

  const CATEGORY_DESCRIPTIONS = {
    'Access': 'Account provisioning, password resets, permissions, and login issues.',
    'Administrative rights': 'Elevated privileges, admin access requests, and role escalations.',
    'HR Support': 'Employee onboarding, leave, payroll, and HR portal inquiries.',
    'Hardware': 'Laptops, monitors, peripherals, printers, and physical device issues.',
    'Internal Project': 'Internal project tracking, project codes, and team resource requests.',
    'Miscellaneous': 'General IT inquiries and uncategorized service requests.',
    'Purchase': 'Software/hardware procurement, quotes, licenses, and order approvals.',
    'Storage': 'Shared drives, disk quota, cloud storage, and folder access.'
  };

  const CLEAN_RE = /http\S+|www\.\S+|@\w+|[^a-zA-Z\s]/g;
  const model = window.TICKET_MODEL;

  const ticketInput = document.getElementById('ticketInput');
  const predictBtn = document.getElementById('predictBtn');
  const clearBtn = document.getElementById('clearBtn');
  const emptyState = document.getElementById('emptyState');
  const resultState = document.getElementById('resultState');
  const predictedLabel = document.getElementById('predictedLabel');
  const predictedConfidence = document.getElementById('predictedConfidence');
  const categoryDesc = document.getElementById('categoryDesc');

  function tokenize(text) {
    const cleaned = text.toLowerCase().replace(CLEAN_RE, '');
    const words = cleaned.split(/\s+/).filter((w) => w.length > 1 && !STOPWORDS.has(w));
    const bigrams = [];
    for (let i = 0; i < words.length - 1; i++) {
      bigrams.push(`${words[i]} ${words[i + 1]}`);
    }
    return words.concat(bigrams);
  }

  function softmax(scores) {
    const maxScore = Math.max(...scores);
    const exps = scores.map((s) => Math.exp(s - maxScore));
    const sumExp = exps.reduce((acc, v) => acc + v, 0);
    return exps.map((v) => v / sumExp);
  }

  function predictTicket(text) {
    const tokens = tokenize(text);
    const scores = model.priors.slice();

    for (const tok of tokens) {
      const w = model.weights[tok];
      if (w) {
        for (let i = 0; i < scores.length; i++) {
          scores[i] += w[i];
        }
      }
    }

    const probs = softmax(scores);
    let bestIdx = 0;
    for (let i = 1; i < probs.length; i++) {
      if (probs[i] > probs[bestIdx]) {
        bestIdx = i;
      }
    }

    return {
      label: model.classes[bestIdx],
      prob: probs[bestIdx]
    };
  }

  function runPrediction() {
    const text = ticketInput.value.trim();
    if (!text) {
      emptyState.classList.remove('hidden');
      resultState.classList.add('hidden');
      return;
    }

    const top = predictTicket(text);
    emptyState.classList.add('hidden');
    resultState.classList.remove('hidden');

    predictedLabel.textContent = top.label;
    predictedConfidence.textContent = `${(top.prob * 100).toFixed(1)}% confidence`;
    categoryDesc.textContent = CATEGORY_DESCRIPTIONS[top.label] || '';
  }

  predictBtn.addEventListener('click', runPrediction);

  clearBtn.addEventListener('click', () => {
    ticketInput.value = '';
    runPrediction();
    ticketInput.focus();
  });

  ticketInput.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      runPrediction();
    }
  });
})();
