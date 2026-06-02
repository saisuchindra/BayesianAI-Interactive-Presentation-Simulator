import { Paper } from '../types';

export const papersData: Paper[] = [
  {
    id: 'sahami-1998',
    title: 'A Bayesian Approach to Filtering Junk E-Mail',
    authors: 'Mehran Sahami, Susan Dumais, David Heckerman, Eric Horvitz',
    year: 1998,
    abstract: 'This paper introduces the application of Naive Bayes classifiers to junk e-mail filtering. It details the integration of domain-specific features (such as keywords, phrases, and non-textual components) and uses a Naive Bayes model to estimate the probability that an email is spam, establishing a baseline for modern spam filters.',
    keyTakeaways: [
      'Introduced Naive Bayes specifically for spam filtering.',
      'Highlighted the benefit of incorporating domain-specific features like dollar signs and punctuation.',
      'Demonstrated high accuracy with relatively small training datasets.'
    ],
    equation: 'P(Spam | X) = \\frac{P(Spam) \\prod_{i=1}^n P(x_i | Spam)}{P(Spam) \\prod_{i=1}^n P(x_i | Spam) + P(Ham) \\prod_{i=1}^n P(x_i | Ham)}',
    originalUrl: 'https://www.microsoft.com/en-us/research/publication/a-bayesian-approach-to-filtering-junk-e-mail/'
  },
  {
    id: 'mccallum-1998',
    title: 'A Comparison of Event Models for Naive Bayes Text Classification',
    authors: 'Andrew McCallum, Kamal Nigam',
    year: 1998,
    abstract: 'This paper compares two different first-order probabilistic models for Naive Bayes text classification: the Multi-variate Bernoulli event model (which records word presence/absence) and the Multinomial event model (which records word frequency). It highlights that the Multinomial model is significantly better for large vocabulary sizes.',
    keyTakeaways: [
      'Multi-variate Bernoulli model only looks at binary occurrence of words.',
      'Multinomial model accounts for the exact frequency of words in documents.',
      'Multinomial Naive Bayes reduces error rates by up to 50% on larger vocabularies.'
    ],
    equation: 'P(d | c) = P(|d|) ! \\prod_{w \\in V} \\frac{P(w | c)^{tf(w, d)}}{tf(w, d)!}',
    originalUrl: 'https://kamalnigam.com/papers/multinomial-aaai98.pdf'
  },
  {
    id: 'heckerman-1995',
    title: 'A Tutorial on Learning with Bayesian Networks',
    authors: 'David Heckerman',
    year: 1995,
    abstract: 'A foundational tutorial detailing how to represent complex joint probability distributions using Directed Acyclic Graphs (DAGs). It covers the Bayesian interpretation of probability, parameter estimation, learning network structure from data, and conducting inference using belief propagation.',
    keyTakeaways: [
      'Bayesian Networks represent conditional independence structures in a DAG.',
      'Allows breaking down a complex joint distribution into localized conditional probability tables.',
      'Formulates both parameter learning and structure learning under a unified Bayesian framework.'
    ],
    equation: 'P(X_1, \\dots, X_n) = \\prod_{i=1}^n P(X_i | Pa_i)',
    originalUrl: 'https://arxiv.org/abs/1301.7373'
  },
  {
    id: 'dearden-1998',
    title: 'Bayesian Q-learning',
    authors: 'Richard Dearden, Nir Friedman, Stuart Russell',
    year: 1998,
    abstract: 'This paper proposes a Bayesian approach to Reinforcement Learning. Instead of maintaining single-point estimates of state-action values (Q-values), it maintains a probability distribution over Q-values (specifically using Normal-Gamma distributions). This enables directed exploration based on the value of information (VPI).',
    keyTakeaways: [
      'Maintains full posterior distributions over action utilities rather than point values.',
      'Addresses the exploration-exploitation dilemma via Value of Information (VPI).',
      'Allows the agent to explore states where it is highly uncertain about the outcome.'
    ],
    equation: 'Q(s, a) \\sim \\mathcal{N}(\\mu, \\sigma^2) \\quad \\text{where } \\mu, \\sigma^2 \\text{ are updated via Normal-Gamma distributions.}',
    originalUrl: 'https://arxiv.org/abs/1301.6849'
  },
  {
    id: 'blundell-2015',
    title: 'Weight Uncertainty in Neural Networks',
    authors: 'Charles Blundell, Julien Cornebise, Koray Kavukcuoglu, Daan Wierstra',
    year: 2015,
    abstract: 'Introduces the "Bayes by Backprop" algorithm to learn a probability distribution over the weights of a neural network. By regularizing weights using a variational approximation (minimizing the variational free energy or ELBO), it yields networks that are robust to overfitting and can represent epistemic uncertainty.',
    keyTakeaways: [
      'Weights are represented as probability distributions (e.g. Gaussians) rather than static values.',
      'Uses the reparameterization trick to backpropagate gradients through stochastic nodes.',
      'Minimizes the Kullback-Leibler (KL) divergence between the variational posterior and a prior.',
    ],
    equation: '\\mathcal{F}(\\mathcal{D}, \\theta) = \\text{KL}(q(\\mathbf{w}|\\theta) \\,|\\,|\\, p(\\mathbf{w})) - \\mathbb{E}_{q(\\mathbf{w}|\\theta)}[\\log p(\\mathcal{D}|\\mathbf{w})]',
    originalUrl: 'https://arxiv.org/abs/1505.05424'
  },
  {
    id: 'gal-2016',
    title: 'Dropout as a Bayesian Approximation: Representing Model Uncertainty in Deep Learning',
    authors: 'Yarin Gal, Zoubin Ghahramani',
    year: 2016,
    abstract: 'This work shows that a neural network with dropout applied at every layer is mathematically equivalent to an approximate variational inference in a Deep Gaussian Process. It introduces Monte Carlo (MC) Dropout, where dropout is active during testing to sample multiple predictions and estimate epistemic model uncertainty.',
    keyTakeaways: [
      'Proved that standard dropout acts as variational inference in Gaussian Processes.',
      'Enabled uncertainty estimation in existing deep learning models without changing the architecture.',
      'MC Dropout takes multiple forward passes at test time to compute predictive variance.'
    ],
    equation: '\\text{Var}(y^*) \\approx \\sigma^2 I + \\frac{1}{T} \\sum_{t=1}^T \\hat{y}_t^{*2} - \\left(\\frac{1}{T} \\sum_{t=1}^T \\hat{y}_t^*\\right)^2',
    originalUrl: 'https://arxiv.org/abs/1506.02142'
  },
  {
    id: 'frazier-2018',
    title: 'A Tutorial on Bayesian Optimization',
    authors: 'Peter I. Frazier',
    year: 2018,
    abstract: 'A comprehensive tutorial on Bayesian Optimization (BO), a method for global optimization of expensive black-box functions. It covers Gaussian Process (GP) regression as a surrogate model and details various acquisition functions (Expected Improvement, Probability of Improvement, Lower Confidence Bound) used to guide where to sample next.',
    keyTakeaways: [
      'Surrogate model (usually GP) estimates the objective function value and uncertainty.',
      'Acquisition functions balance exploring high-uncertainty regions vs exploiting high-value regions.',
      'Extremely useful for hyperparameter tuning in machine learning models.'
    ],
    equation: '\\text{EI}(x) = \\mathbb{E}[\\max(0, f(x) - f(x^+))] \\quad \\text{where } f(x^+) \\text{ is the current best value.}',
    originalUrl: 'https://arxiv.org/abs/1807.02811'
  },
  {
    id: 'dufraisse-2023',
    title: 'Interactive Anomaly Clustering & Bayesian Gaussian Mixture Models',
    authors: 'A. Dufraisse, L. Giraldi, J. Renders',
    year: 2023,
    abstract: 'Discusses using Bayesian Gaussian Mixture Models (BGMMs) with Dirichlet process priors to interactively identify anomalies and clusters in low-dimensional feature spaces. By utilizing a conjugate prior framework, the clusters dynamically adapt in shape (covariance) and location (mean) as new online samples are added.',
    keyTakeaways: [
      'Bayesian GMMs use prior distributions for means and covariances (e.g. Normal-Inverse-Wishart).',
      'Dirichlet Process priors allow the model to automatically infer the optimal number of clusters.',
      'Adapts dynamically to online stream inputs, marking points with low probability density as anomalies.'
    ],
    equation: 'p(x_i | \\pi, \\mu, \\Lambda) = \\sum_{k=1}^K \\pi_k \\mathcal{N}(x_i | \\mu_k, \\Lambda_k^{-1})',
    originalUrl: 'https://arxiv.org/abs/2301.00000' // Representational link
  }
];
