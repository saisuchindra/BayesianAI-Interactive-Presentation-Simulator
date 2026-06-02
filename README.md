# 🌌 Bayesian Intelligence Lab

An interactive web-based laboratory and simulator built with **Next.js**, **React**, **TypeScript**, and **Tailwind CSS**. This application serves as an educational suite and experimentation playground for exploring **Bayesian probability**, **probabilistic graphical models**, and **uncertainty in machine learning**.

---

## 🚀 Features

The application is structured into two main workspaces:

### 1. 📊 Bayes' Theorem Visual Lab
An interactive simulation designed to build intuition around prior beliefs and evidence updates using a spam/ham e-mail filtering scenario.
*   **Real-time Parameter Control**: Adjust sliders for **Prior Probability** $P(\text{Spam})$, **Sensitivity** $P(\text{Free} \mid \text{Spam})$ (True Positive Rate), and **Specificity** $P(\text{No Free} \mid \text{Ham})$ (True Negative Rate).
*   **SVG Probability Flow Tree**: An animated vector graph depicting how 200 sample e-mails partition dynamically down decision branches.
*   **Interactive Grid**: Click on any of the 200 simulated email nodes to inspect its contents (subject, body) and see its computed posterior spam probability.
*   **Classifier Sandbox**: Type or paste custom emails to see a multivariate Naive Bayes model calculate spam probability on a sleek, semi-circular speedometer gauge.

### 2. 📚 Landmark Literature Explorer
A curated database of foundational publications in Bayesian statistics and machine learning. Each paper card features a structured abstract, core takeaways, foundational mathematical equations, and a **local live interactive mini-simulation** of the paper's key mechanism:

*   **A Bayesian Approach to Filtering Junk E-Mail** *(Sahami et al., 1998)*
    *   *Simulation*: Basic Naive Bayes email classifier utilizing textual domain-specific features.
*   **A Comparison of Event Models for Naive Bayes Text Classification** *(McCallum & Nigam, 1998)*
    *   *Simulation*: Direct comparison sandbox between binary Multivariate Bernoulli and frequency-based Multinomial models.
*   **A Tutorial on Learning with Bayesian Networks** *(Heckerman, 1995)*
    *   *Simulation*: Interactive Directed Acyclic Graph (DAG) viewer for calculating joint probability tables.
*   **Bayesian Q-learning** *(Dearden et al., 1998)*
    *   *Simulation*: Reinforcement learning grid-world showing value distributions and Value of Information (VPI) exploration.
*   **Weight Uncertainty in Neural Networks** *(Blundell et al., 2015)*
    *   *Simulation*: "Bayes by Backprop" visualization showing weight distributions and prediction intervals.
*   **Dropout as a Bayesian Approximation: Representing Model Uncertainty in Deep Learning** *(Gal & Ghahramani, 2016)*
    *   *Simulation*: Monte Carlo (MC) Dropout simulator showing predictive variance and confidence bands over regression tasks.
*   **A Tutorial on Bayesian Optimization** *(Frazier, 2018)*
    *   *Simulation*: Gaussian Process surrogate model and acquisition function visualizer (Expected Improvement, LCB).
*   **Interactive Anomaly Clustering & Bayesian Gaussian Mixture Models** *(Dufraisse et al., 2023)*
    *   *Simulation*: Dynamic online BGMM clustering with Dirichlet process priors, highlighting anomalous incoming stream points.

---

## 🛠️ Technology Stack

*   **Core**: React 19, Next.js 16 (App Router), TypeScript
*   **Styling**: Tailwind CSS v4 (incorporating glassmorphic panels, dark mode colorways, and responsive layouts)
*   **Icons**: Lucide React
*   **Extras**: Canvas Confetti (interactive feedback)

---

## 💻 Getting Started

Follow these steps to run the application locally:

### 1. Clone the repository
```bash
git clone https://github.com/saisuchindra/BayesianAI-Interactive-Presentation-Simulator.git
cd BayesianAI-Interactive-Presentation-Simulator
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start the local development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your web browser to explore the dashboard.

---

## 📁 Project Structure

```
presentation-ai/
├── src/
│   ├── app/                 # Next.js App Router (pages and layouts)
│   ├── components/          # Reusable UI modules
│   │   ├── simulations/     # Landmark paper mini-simulations (8 interactive models)
│   │   ├── BayesSimulator   # Main Bayes visualizer component
│   │   └── LiteratureExplorer # Paper explorer interface
│   ├── lib/                 # Core logic, static paper data, themes, services
│   └── types/               # Type definitions
```
