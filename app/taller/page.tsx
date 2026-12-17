import ScrollFx from "@/components/ScrollFx";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import MuestraBanner from "@/components/MuestraBanner";
import StatusBar from "@/components/StatusBar";
import Niveles from "@/components/Niveles";
import ProximaClase from "@/components/ProximaClase";
import Clases from "@/components/Clases";
import Programa from "@/components/Programa";
import Metodo from "@/components/Metodo";
import Info from "@/components/Info";
import Talleristas from "@/components/Talleristas";
import Cta from "@/components/Cta";
import Footer from "@/components/Footer";

export default function Taller() {
  return (
    <>
      <div className="bg-grid" />
      <ScrollFx />
      <Nav />
      <Hero />
      <MuestraBanner />
      <StatusBar />
      <ProximaClase />
      <Niveles />
      <Clases />
      <Programa />
      <Metodo />
      <Info />
      <Talleristas />
      <Cta />
      <Footer />
    </>
  );
}
