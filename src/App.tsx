import { About } from './components/About/About'
import { CertificatesSection } from './components/Certificates/CertificatesSection'
import { Contact } from './components/Contact/Contact'
import { Footer } from './components/Footer/Footer'
import { Hero } from './components/Hero/Hero'
import { Navbar } from './components/Navbar/Navbar'
import { ResearchSection } from './components/Research/ResearchSection'
import { PetalDefs } from './components/shared/Petal'

export default function App() {
  return (
    <>
      <PetalDefs />
      <Navbar />
      <main>
        <Hero />
        <ResearchSection />
        <CertificatesSection />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
