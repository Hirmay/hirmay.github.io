import { ArrowDown, ArrowUpRight, Mail } from 'lucide-react';
import { BlockMps } from './block-mps';
import { ChargeFlowDiagram } from './tensor-diagrams';
import { EdgeNetworks } from './edge-networks';
import { HeroNetworkSketch } from './hero-network-sketch';
import { HeroRidges } from './past-work/hero-ridges';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';
import { SizeFigure } from './size-figure';
import { ThermalExplorer } from './thermal-explorer';

const email = 'mailto:hirmaysandesara@gmail.com';
const paper = 'https://arxiv.org/abs/2612.23522';

const papers = [
  {
    year: '2026',
    title: 'MPS Compressed Majorana Propagation',
    text: 'H. Sandesara, B. Decker and C. B. Mendl. Preprint, arXiv:2612.23522.',
    links: [['arXiv', paper]],
  },
  {
    year: '2026',
    title: 'Poster: MPS Compressed Majorana Propagation',
    text: 'Tensor Network based approaches to Quantum Many-Body Systems, Isaac Newton Institute, Cambridge, October 2026.',
    links: [['Poster (PDF)', '/poster.pdf']],
  },
  {
    year: '2025',
    title: 'A quantum approach for optimal control',
    text: <>H. Sandesara, A. Shukla and P. Vedula. <em>Quantum Information Processing</em> 24, 95.</>,
    links: [['Interactive story', '/past-work'], ['Journal', 'https://doi.org/10.1007/s11128-025-04710-z'], ['arXiv', 'https://arxiv.org/abs/2407.02864']],
  },
  {
    year: '2022',
    title: 'Space Sustainability Using Quantum Computing',
    text: 'H. Sandesara et al. White paper, OSF Preprints. Space-debris removal written as knapsack and routing problems.',
    links: [['OSF', 'https://doi.org/10.31219/osf.io/wndfb']],
  },
];

const research = [
  {
    when: 'Master’s thesis, completed Nov 2026',
    title: 'Technical University of Munich',
    text: 'Operator matrix product states for Majorana propagation, supervised by Prof. Christian B. Mendl. Grade 1.0, the best on the German scale.',
  },
  {
    when: 'May to Oct 2026',
    title: 'Fraunhofer IIS, Quantum Compilation Group',
    text: 'Student researcher with Sarah Volkamer and Daniel D. Scherer. I integrated automated cut selection into a circuit-cutting package, surveyed cutting methods for multi-qubit gates, and wrote notebooks to test the cut-finding approaches.',
  },
  {
    when: 'Apr to Aug 2024',
    title: 'Quantum Open Source Foundation',
    text: 'Mentee of Ryan Hill, qBraid. One of about 40 chosen from more than 200 applicants. I worked on the design of a Python framework for quantum reservoir computing and its connection to QuEra’s computing resources.',
  },
  {
    when: 'Sep 2023 to May 2024',
    title: 'Ahmedabad University',
    text: 'Research assistant on the optimal control paper: the multidimensional formulation and a variational quantum method for its non-Hermitian Hamiltonians.',
  },
  {
    when: 'Jul to Dec 2022',
    title: 'Artificial Brain',
    text: 'Quantum computing intern. I co-wrote the space-debris white paper, and worked on scheduling for Earth-observation satellites and a D-Wave prototype for portfolio optimisation.',
  },
];

const projects = [
  {
    when: 'MIT iQuHACK, IonQ Challenge, 2026',
    prize: 'Second prize',
    title: 'Distilling entanglement on a tight budget',
    text: 'I led a team of four. Our heuristic parity-check protocol worked with a minimal, single-Bell-pair budget, claimed network links at a fidelity of at least 0.9 and scored 89.',
    links: [['Code and report', 'https://github.com/Hirmay/iQuHack-IonQ-Challenge---2nd-Prize']],
  },
  {
    when: 'QHack Open Hackathon, 2024',
    prize: 'Third prize',
    title: 'Shallow circuits for open quantum systems',
    text: 'Third in the Seeing the Future challenge and in the AWS top 3. I led the work on shallow circuits for state preparation and time evolution. We tested state preparation on synthetic data and Alzheimer’s patient data, using NVIDIA cuQuantum on GPUs.',
    links: [['Code and report', 'https://github.com/Hirmay/Qhack']],
  },
  {
    when: 'Classiq QRISE Challenge, 2024',
    prize: 'Winner',
    title: 'Coupled oscillators on a quantum computer',
    text: 'We derived the Hamiltonian and built state preparation and simulation on Classiq’s platform, trading circuit depth against fidelity.',
    links: [['Code', 'https://github.com/Hirmay/QRise/tree/main']],
  },
  {
    when: 'Open source',
    title: 'Qiskit',
    text: 'Uniform-superposition state preparation in the circuit library, help with a Terra bug fix, material on Grover’s algorithm for the textbook, and more than 5,000 words translated into Hindi.',
    links: [['Circuit library', 'https://github.com/Qiskit/qiskit/pull/12112'], ['Bug fix', 'https://github.com/Qiskit/qiskit/pull/4948']],
  },
];

function Links({ items }: { items: string[][] }) {
  return (
    <p className="entry-links">
      {items.map(([label, href]) => (
        <a key={href} href={href}>{label} {href.startsWith('http') && <ArrowUpRight size={15} aria-hidden="true" />}</a>
      ))}
    </p>
  );
}

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <p className="section-kicker">M.Sc. graduate, Technical University of Munich</p>
            <h1>
              Hirmay
              <br />
              Sandesara<span>.</span>
            </h1>
            <p className="intro">
              I develop numerical methods for quantum many-body systems. My latest paper compresses the operators of
              interacting fermions into matrix product states and <mark className="text-highlight">reads their minus signs from the bonds</mark>.
            </p>
            <p className="phd-status">
              <strong>I’m looking for a PhD position starting in <span className="phd-start">Fall 2027.</span></strong>
            </p>
            <div className="hero-actions">
              <a className="primary-action" href="#research">
                See the main result <ArrowDown size={17} aria-hidden="true" />
              </a>
              <a className="text-action" href={paper}>
                arXiv:2612.23522 <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <a className="text-action" href={email}>
                <Mail size={18} strokeWidth={1.7} aria-hidden="true" /> Get in touch
              </a>
            </div>
          </div>

          <div className="portrait-wrap">
            <HeroNetworkSketch />
            <div className="portrait-frame">
              <img src="/hirmay-sandesara.jpg" alt="Portrait of Hirmay Sandesara" className="portrait" width={901} height={1120} />
            </div>
            <p className="portrait-note">Based in Munich, Germany</p>
          </div>
        </section>

        <section className="result-section" id="research">
          <p className="section-kicker">Main result of my master’s thesis</p>
          <div className="section-grid">
            <h2>6 to 16 times closer to the reference, for the same storage.</h2>
            <div>
              <p>
                Electrons that hop between sites and repel each other are hard to simulate. Majorana propagation writes
                their thermal state as a sum of operator strings and keeps the strings whose coefficients are large enough.
                As the system cools, their number outgrows the computer.
              </p>
              <p>
                I store the same coefficients as a matrix product state (MPS). Below it is compared with the code used by
                Rudolph et al., which we ran on the same 19 sites. The MPS shown never stores more numbers.
              </p>
            </div>
          </div>
          <ThermalExplorer />
        </section>

        <section className="research-section" id="method">
          <p className="section-kicker">How it works</p>
          <div className="section-grid">
            <h2>One parity bit per bond replaces the long sign.</h2>
            <div>
              <p>
                Swapping two fermions flips a sign, so a hop between distant sites depends on everything in between. A
                matrix product state stores the lattice as a chain, row by row, and neighbours in different rows end up
                far apart.
              </p>
              <p>
                Each bond of our MPS carries one extra bit: the parity of everything to its left. The sign of a hop can
                then be read next to its two ends. The same bit makes every tensor sparse: only the blocks that respect
                it are stored, which is half of them.
              </p>
            </div>
          </div>
          <BlockMps />
          <div className="method-card">
            <div className="method-copy">
              <div>
                <p className="method-label">The charge rule</p>
                <p className="equation">q<sub>R</sub> = q<sub>L</sub> ⊕ p(s)</p>
              </div>
              <p>
                The charge to the right of a tensor is the charge to its left plus the parity of the site, modulo 2. The
                three steps below apply one long-range term with it.
              </p>
            </div>
            <ChargeFlowDiagram />
          </div>
          <EdgeNetworks />
          <SizeFigure />
          <div className="findings">
            <h3>Where it stops</h3>
            <p>
              Growing bonds are the bottleneck. In real time, each further unit of time costs four to eight times the one
              before. When few strings branch, as at short real times, keeping the strings one by one is faster.
            </p>
          </div>
        </section>

        <section className="papers-section" id="papers">
          <h2>Papers and talks</h2>
          <ul className="paper-list">
            {papers.map((item) => (
              <li key={item.title}>
                <span>{item.year}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
                <Links items={item.links} />
              </li>
            ))}
          </ul>
        </section>

        <section className="work-section" id="work">
          <p className="section-kicker">Past work</p>
          <div className="story">
            <div>
              <h2>Steering a system by solving a wave equation.</h2>
              <p>
                Before tensor networks, I worked on optimal control at Ahmedabad University: how to steer a system at the
                least cost. For a class of nonlinear problems, we showed that the answer follows from a linear
                Schrödinger-type equation, solved backward from the final cost. The best control is then the slope of
                ln Ψ at the current state.
              </p>
              <div className="hero-actions">
                <a className="primary-action" href="/past-work">Read the interactive story</a>
                <a className="text-action" href="https://doi.org/10.1007/s11128-025-04710-z">Published paper <ArrowUpRight size={16} aria-hidden="true" /></a>
              </div>
            </div>
            <HeroRidges />
          </div>
          <div className="entries">
            <div>
              <h3>Research</h3>
              <ul>
                {research.map((item) => (
                  <li key={item.title}>
                    <p className="entry-when">{item.when}</p>
                    <h4>{item.title}</h4>
                    <p>{item.text}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Projects</h3>
              <ul>
                {projects.map((item) => (
                  <li key={item.title}>
                    <p className="entry-when">{item.when}{item.prize && <strong>{item.prize}</strong>}</p>
                    <h4>{item.title}</h4>
                    <p>{item.text}</p>
                    <Links items={item.links} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="background-section" id="background">
          <div className="section-grid">
            <div>
              <h2>When do the ranks stay small, and what does accuracy cost?</h2>
              <p>
                Those are the questions I want to work on. I am most interested in tensor networks for fermions, thermal
                states and strongly interacting systems, and I care as much about where a representation fails as where it
                works.
              </p>
              <p>If you have a PhD position, or want to talk about any of this, please write to me.</p>
              <a className="contact-email" href={email}>hirmaysandesara<wbr />@gmail.com</a>
            </div>
            <dl className="timeline">
              <div>
                <dt>2024 to 2026</dt>
                <dd><strong>M.Sc. Computational Science and Engineering</strong>Technical University of Munich. Final grade 1.4, thesis 1.0 (German scale, 1.0 is best). Merit-based tuition waiver and Deutschlandstipendium.</dd>
              </div>
              <div>
                <dt>2019 to 2023</dt>
                <dd><strong>B.Tech. Computer Science and Engineering</strong>Ahmedabad University. Rank 2 of 140, certificate of highest excellence.</dd>
              </div>
              <div>
                <dt>Teaching</dt>
                <dd>Tutorials and labs in computer networks and advanced statistics for more than 190 students, January to May 2023.</dd>
              </div>
            </dl>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
