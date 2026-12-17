<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:import href="core/pretext-html.xsl"/>

  <!-- Name the destinations on the contents page and in the sidebar. -->
  <xsl:template match="book/frontmatter" mode="title-short">Cover and preface</xsl:template>
  <xsl:template match="book/backmatter" mode="title-short">Glossary, geometry and bibliography</xsl:template>

  <!-- Show the same student introduction above the chapter link on the LCA Part page. -->
  <xsl:template match="part[@xml:id='part-lca']" mode="author-byline">
    <xsl:apply-imports/>
    <xsl:apply-templates select="ancestor::book/frontmatter/preface/paragraphs[@xml:id='preface-lca']">
      <xsl:with-param name="heading-level" select="$chunk-heading-level + 1"/>
    </xsl:apply-templates>
  </xsl:template>

  <!-- Keep the pupil's current payment in the same frame when expanding it. -->
  <xsl:template match="interactive[@xml:id='l2lp-snack-shop']" mode="iframe-interactive">
    <iframe id="l2lp-snack-shop" src="{@iframe}" width="100%" height="760"
            title="{shortdescription}" allow="fullscreen" allowfullscreen="allowfullscreen"
            style="border:0;display:block;width:100%"></iframe>
    <script>
      (() => {
        const frame = document.currentScript.previousElementSibling;
        const origin = new URL(frame.src).origin;
        window.addEventListener("message", event => {
          if (event.source !== frame.contentWindow || event.origin !== origin) return;
          const data = event.data;
          if (data?.type === "wcm-snack-height" &amp;&amp; Number.isFinite(data.height)) {
            frame.height = String(Math.ceil(Math.min(5000, Math.max(300, data.height))));
          }
          if (data?.type === "wcm-snack-expand") {
            frame.classList.toggle("snack-expanded", data.expand === true);
          }
        });
        frame.addEventListener("load", () => {
          frame.classList.remove("snack-expanded");
          frame.contentWindow.postMessage({type: "wcm-snack-measure"}, origin);
        });
      })();
    </script>
  </xsl:template>

  <!-- The counting app reports its content height as pupils change modes and open controls. -->
  <xsl:template match="interactive[@xml:id='looking-counting-app']" mode="iframe-interactive">
    <xsl:apply-imports/>
    <script>
      (() => {
        const frame = document.currentScript.parentElement.querySelector("iframe");
        const origin = new URL(frame.src).origin;
        window.addEventListener("message", (event) => {
          if (event.origin !== origin || event.source !== frame.contentWindow) return;
          const size = event.data;
          if (size?.type !== "wcm-count-height" || !Number.isFinite(size.height) || size.height &lt; 1) return;
          frame.style.height = Math.ceil(size.height) + "px";
        });
      })();
    </script>
  </xsl:template>

  <!-- The chapter summary emits its permalink immediately after the chapter links. -->
  <xsl:template match="chapter[@xml:id='chapter-probability' or @xml:id='lc-ol-counting' or @xml:id='lc-hl-statistics-introduction']" mode="permalink">
    <div id="local-rainfall" class="rainfall-activity">
      <xsl:choose>
        <xsl:when test="@xml:id='lc-ol-counting'">
          <p>Choose six months at one station. Calculate the range and the mean monthly rainfall. Check your mean against the chart.</p>
        </xsl:when>
        <xsl:when test="@xml:id='lc-hl-statistics-introduction'">
          <p>Compare December to February at the same station for three winters. How much does the total vary? What further evidence would you need before drawing a conclusion about the local climate?</p>
        </xsl:when>
      </xsl:choose>
      <iframe title="Rainfall at my local weather station" src="https://ronandownes.github.io/apps/statistics/local-rainfall/"
              width="100%" height="690" style="border:0;display:block;width:100%" loading="lazy"
              data-dark-mode-enabled="true"></iframe>
      <p><a href="https://ronandownes.github.io/apps/statistics/local-rainfall/">Open the rainfall chart on its own</a></p>
    </div>
    <xsl:apply-imports/>
  </xsl:template>
</xsl:stylesheet>
