// Copy for the CUSUM explainer on the Research page. In `text`, $...$ is
// inline LaTeX, and the usual [text](url) and ==text== marks work. `eq` is
// display LaTeX. Figures: components/CusumFig.astro and CusumLab.astro.
export type CusumFigName = 'signal' | 'scores' | 'sum' | 'reset' | 'psk' | 'glr';
export interface Step {
  title: string;
  body: ({ text: string } | { eq: string })[];
  fig?: CusumFigName;
  alt?: string;
  caption?: string;
  lab?: boolean; // full width, with the interactive figure under it
}
const t = (text: string) => ({ text });
const eq = (s: TemplateStringsArray) => ({ eq: s.raw[0] });
const r = String.raw;

export const cusum: { title: string; intro: string; steps: Step[]; refs: { id: string; text: string }[]; doubt: string; stillInDoubt: string } = {
  title: 'CUSUM, from the likelihood ratio up',
  intro: r`A receiver, a sensor or a patient monitor produces samples whose distribution changes at an unknown time. We want to stop as soon as possible after the change, and rarely before it. This page derives the CUSUM procedure for that problem, following [Page (1954)](#ref-page) and [Basseville and Nikiforov (1993)](#ref-bn), then applies it to modulation switching as in our paper, and closes with the unknown-parameter case as treated by [Prabuchandran K.J. et al. (2019)](#ref-odcp).`,
  steps: [
    {
      title: 'The problem',
      body: [
        t(r`Let $x_1, x_2, \dots$ be independent observations with density $p_0$ before an unknown, non-random time $\tau$, and $p_1$ from $\tau$ onwards:`),
        eq`x_k \sim \begin{cases} p_0, & k < \tau \\ p_1, & k \ge \tau. \end{cases}`,
        t(r`A detector is a stopping time $T$: whether to stop at time $k$ may depend only on $x_1, \dots, x_k$. Stopping at $T < \tau$ is a false alarm. Otherwise the delay is $T - \tau$.`),
        t(r`The running example is a unit shift in a Gaussian mean, $p_0 = \mathcal N(0, 1)$ and $p_1 = \mathcal N(\mu, 1)$ with $\mu = 1$ and $\tau = 71$. The shift is only as large as the noise.`),
      ],
      fig: 'signal',
      alt: 'A noisy sequence of 120 samples whose mean steps from 0 to 1 at sample 71.',
      caption: r`One realisation of $x_k$. Every still figure for this example uses these samples.`,
    },
    {
      title: 'The log-likelihood ratio',
      body: [
        t(r`Everything the sample $x_k$ says about $p_1$ against $p_0$ is in its log-likelihood ratio (LLR),`),
        eq`\ell_k = \ln \frac{p_1(x_k)}{p_0(x_k)}.`,
        t(r`Its mean changes sign at the change, and the size of each drift is a Kullback–Leibler divergence:`),
        eq`\begin{aligned} \mathbb E_0[\ell_k] &= -D(p_0 \,\|\, p_1) < 0, \\ \mathbb E_1[\ell_k] &= \phantom{-}D(p_1 \,\|\, p_0) > 0. \end{aligned}`,
        t(r`For the Gaussian example $\ell_k = \mu x_k - \mu^2/2$, and both divergences equal $\mu^2/2$.`),
      ],
      fig: 'scores',
      alt: 'One bar per sample showing its log-likelihood ratio, mostly negative before the change and mostly positive after it.',
      caption: r`$\ell_k$ for each sample. Single values are unreliable; only their average changes sign.`,
    },
    {
      title: 'The cumulative sum',
      body: [
        t(r`Write $S_k = \sum_{i=1}^{k} \ell_i$, with $S_0 = 0$. It drifts down before $\tau$ and up after it. Now test “no change” against “a change at $j$” for every $j \le k$ and keep the best $j$. Maximising the likelihood ratio gives`),
        eq`\max_{1 \le j \le k} \sum_{i=j}^{k} \ell_i \;=\; S_k - \min_{0 \le j < k} S_j .`,
        t(r`So the evidence for a change is how far $S_k$ has risen above its running minimum, and the maximum-likelihood estimate of the change time sits just after that minimum:`),
        eq`\hat\tau = 1 + \operatorname*{arg\,min}_{0 \le j < T} S_j .`,
      ],
      fig: 'sum',
      alt: 'The cumulative sum falls until the change and then rises. Its minimum is marked at the change.',
      caption: r`$S_k$ and its minimum, which here falls exactly on the last pre-change sample.`,
    },
    {
      title: 'The recursion',
      body: [
        t(r`Storing the whole path is unnecessary. Clipping at zero gives the same alarms for any threshold $h > 0$, with one addition and one comparison per sample:`),
        eq`\begin{aligned} W_k &= \max\{0,\; W_{k-1} + \ell_k\}, \quad W_0 = 0, \\ T &= \inf\{k \ge 1 : W_k \ge h\}. \end{aligned}`,
        t(r`This is Page's procedure ([Basseville and Nikiforov, §2.2](#ref-bn)). It can also be read as a sequential probability ratio test with lower threshold $0$, restarted each time it accepts $p_0$. Without the reset, a long pre-change stretch would leave $S_k$ far below zero and the delay would grow with $\tau$.`),
      ],
      fig: 'reset',
      alt: 'The CUSUM statistic stays near zero before the change and grows roughly linearly after it.',
      caption: r`$W_k$ for the same samples. After $\tau$ it climbs with slope $D(p_1 \,\|\, p_0)$ on average.`,
    },
    {
      title: 'Choosing the threshold',
      body: [
        t(r`Two quantities pull against each other: the average run length to false alarm, and the worst-case average detection delay in the sense of [Lorden (1971)](#ref-lorden).`),
        eq`\begin{aligned} \mathrm{ARL2FA}(T) &= \mathbb E_\infty[T], \\ \mathrm{WADD}(T) &= \sup_{\tau \ge 1}\, \operatorname{ess\,sup} \\ &\qquad \mathbb E_\tau\!\left[(T-\tau)^+ \mid \mathcal F_{\tau-1}\right]. \end{aligned}`,
        t(r`For CUSUM the worst case is $W_{\tau-1} = 0$. Wald's approximation ([Basseville and Nikiforov, §5.2.2](#ref-bn)) then gives, for LLR increments,`),
        eq`\begin{aligned} \mathrm{ARL2FA} &\approx \frac{e^{h} - h - 1}{D(p_0 \,\|\, p_1)}, \\[4pt] \mathrm{WADD} &\approx \frac{e^{-h} + h - 1}{D(p_1 \,\|\, p_0)} . \end{aligned}`,
        t(r`Raising $h$ buys false-alarm protection exponentially and costs delay only linearly. In the limit, $\mathrm{WADD} \sim \ln(\mathrm{ARL2FA}) / D(p_1 \,\|\, p_0)$, and no procedure does better to first order ([Lorden, 1971](#ref-lorden)). For independent samples with known $p_0$ and $p_1$, CUSUM is exactly optimal under this criterion ([Moustakides, 1986](#ref-moustakides)).`),
        t(r`The statistic overshoots $h$ when it crosses, so Wald's formula underestimates both. Siegmund's correction replaces $h$ by $h + \varrho_+ - \varrho_-$, the expected overshoots at the two boundaries. For Gaussian increments that is about $h + 1.166\,\mu$, which is what the lab uses.`),
      ],
      lab: true,
    },
    {
      title: 'Application: PSK modulation switching',
      body: [
        t(r`In [our paper](https://arxiv.org/abs/2610.14208) the transmitter switches from $M'$-PSK to $M$-PSK at time $\tau$ over an AWGN channel. With $\tilde r_k$ the normalised matched-filter output and $\gamma_s$ the symbol SNR, the log-likelihood under $M$-PSK is`),
        eq`l^{k}_{M} = \ln\!\left[ \frac{2}{M} \sum_{i=0}^{M/2-1} \cosh\!\left( \sqrt{2\gamma_s}\, \Re\{\tilde r_k e^{j2\pi i/M}\} \right) \right]`,
        t(r`and $\ell_k = l^{k}_{M} - l^{k}_{M'}$. Its distribution is hard to characterise, so for the analysis we use the low-SNR approximation $\lambda_k = \Re\{(\tilde r_k)^M\}$, valid for $M' \ge 2M$. Before the change $\lambda_k$ has zero mean, and so no negative drift. We therefore subtract the midpoint of its two means:`),
        eq`\begin{aligned} W_k &= \max\{0,\; W_{k-1} + \lambda_k - b\}, \\ b &= \tfrac12 (2\gamma_s)^{M/2}. \end{aligned}`,
        t(r`For QPSK to BPSK, $\lambda_k = \tilde r_{I,k}^2 - \tilde r_{Q,k}^2$. We derive its moment-generating function and density in closed form, and use them in the Wald and Siegmund approximations to set $h$. For other PSK pairs we analyse the moving-sum (MOSUM) statistic $\sum_{i=k-w+1}^{k} \lambda_i$, treating its values as jointly Gaussian, and bound both measures.`),
      ],
      fig: 'psk',
      alt: 'Received symbols in the complex plane: four noisy clusters for QPSK, then two for BPSK.',
      caption: r`Received symbols before and after a QPSK to BPSK switch, at about 12 dB so the clusters are visible. The mean is zero in both cases.`,
    },
    {
      title: 'When the parameters are unknown',
      body: [
        t(r`CUSUM needs $p_0$ and $p_1$. If they are known only up to parameters, maximise over those too. This is the generalised likelihood ratio (GLR), [Basseville and Nikiforov, §2.4.3](#ref-bn). It no longer reduces to a one-line recursion.`),
        t(r`[Prabuchandran K.J. et al. (2019)](#ref-odcp) take this route for data with several changes. Their algorithm, ODCP, models compositional data (each sample is a probability vector) as Dirichlet. It keeps an active window $x_1, \dots, x_t$ with at most one change, fits the parameters on each side of every split, and compares the best split with no split:`),
        eq`\begin{aligned} LL_\tau &= \ln p(x_{1:\tau} \mid \hat\eta_L^\tau) + \ln p(x_{\tau+1:t} \mid \hat\eta_R^\tau), \\ Z^* &= \max_\tau LL_\tau - LL_0 . \end{aligned}`,
        t(r`Instead of a fixed threshold, $Z^*$ is judged by a permutation-style test on random subsets of the window. If a change is found, the data before it is dropped and the search restarts from there. Otherwise the window grows by the next batch.`),
      ],
      fig: 'glr',
      alt: 'The gain in log-likelihood from splitting the window at each possible point, with its peak marked near the true change.',
      caption: r`$LL_\tau - LL_0$ for our example, with Gaussian likelihoods and both means estimated from the data.`,
    },
  ],
  refs: [
    { id: 'page', text: 'E. S. Page, “Continuous inspection schemes,” Biometrika, vol. 41, no. 1/2, pp. 100–115, 1954.' },
    { id: 'lorden', text: 'G. Lorden, “Procedures for reacting to a change in distribution,” Annals of Mathematical Statistics, vol. 42, pp. 1897–1908, 1971.' },
    { id: 'moustakides', text: 'G. V. Moustakides, “Optimal stopping times for detecting changes in distributions,” Annals of Statistics, vol. 14, pp. 1379–1387, 1986.' },
    { id: 'bn', text: 'M. Basseville and I. V. Nikiforov, [Detection of Abrupt Changes: Theory and Application](https://people.irisa.fr/Michele.Basseville/kniga/kniga.html). Prentice Hall, 1993.' },
    { id: 'odcp', text: 'Prabuchandran K.J., N. Singh, P. Dayama and V. Pandit, [“Change point detection for compositional multivariate data,”](https://arxiv.org/abs/1901.04935) arXiv:1901.04935, 2019.' },
    { id: 'psk', text: 'G. Kataria, D. Sequeira and A. Yardi, [“Sequential change point detection for PSK modulation switching,”](https://arxiv.org/abs/2610.14208) arXiv:2610.14208, 2026.' },
  ],
  doubt: 'If in doubt, please [re-read this page](#explain).',
  stillInDoubt: 'If still in doubt, get in touch with',
};
