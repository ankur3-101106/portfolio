import React from "react";
import Layout from "@theme-original/Layout";
import ScrollProgress from "@site/src/components/ScrollProgress";
import LiquidGlassNavbar from "@site/src/components/LiquidGlassNavbar";

export default function LayoutWrapper(props) {
  return (
    <>
      <Layout {...props} />
      <ScrollProgress />
      <LiquidGlassNavbar />
    </>
  );
}