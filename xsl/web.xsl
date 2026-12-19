<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:import href="core/pretext-html.xsl"/>
  <xsl:include href="year-numbers.xsl"/>

  <!-- The preface pictures are links from the first paint. The glossary script
       adds in-place definitions. The same xrefs work on paper and without JS. -->
  <xsl:template match="preface/p[@xml:id='preface-values-heading' or @xml:id='preface-principles-heading']">
    <h2 class="preface-label" id="{@xml:id}"><xsl:value-of select="."/></h2>
  </xsl:template>
  <xsl:template match="preface/p[@xml:id='preface-values' or @xml:id='preface-principles']">
    <nav class="wc-preface-grid" id="{@xml:id}" aria-labelledby="{@xml:id}-heading">
      <xsl:for-each select="xref">
        <a href="chapter-glossary.html#{@ref}">
          <span class="wc-preface-icon" aria-hidden="true">
            <xsl:choose>
              <xsl:when test="@ref='glossary-care'">♡</xsl:when>
              <xsl:when test="@ref='glossary-respect'">◇</xsl:when>
              <xsl:when test="@ref='glossary-community'">◎</xsl:when>
              <xsl:when test="@ref='glossary-equality-of-opportunity'">=</xsl:when>
              <xsl:when test="@ref='glossary-problem-solving'">?</xsl:when>
              <xsl:when test="@ref='glossary-formative-assessment'">✓</xsl:when>
              <xsl:when test="@ref='glossary-immediate-feedback'">↻</xsl:when>
              <xsl:when test="@ref='glossary-individuality'">◉</xsl:when>
              <xsl:when test="@ref='glossary-language-accessibility'">Aa</xsl:when>
              <xsl:when test="@ref='glossary-learning-gradients'">
                <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" style="display:block">
                  <path d="M2 19H9V12H16V5H22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
                </svg>
              </xsl:when>
              <xsl:when test="@ref='glossary-scaffolding'">▤</xsl:when>
              <xsl:when test="@ref='glossary-low-floor-high-ceiling'">⇧</xsl:when>
              <xsl:when test="@ref='glossary-multimodal-learning'">◫</xsl:when>
              <xsl:when test="@ref='glossary-digital-learning'">▣</xsl:when>
              <xsl:when test="@ref='glossary-resource-design'">✎</xsl:when>
              <xsl:when test="@ref='glossary-professional-oversight'">⊙</xsl:when>
            </xsl:choose>
          </span>
          <span><xsl:value-of select="."/></span>
        </a>
      </xsl:for-each>
    </nav>
  </xsl:template>

  <!-- Use the same year list in the main contents and the native drawer. -->
  <xsl:template match="part" mode="toc-item">
    <xsl:variable name="part" select="."/>
    <xsl:variable name="years" select="$programmes[@ref=$part/@xml:id]/year"/>
    <xsl:choose>
      <xsl:when test="count($years) &gt; 1">
        <li>
          <xsl:apply-templates select="." mode="toc-item-properties"/>
          <ul class="structural toc-item-list" id="ptx-toc-group-{@xml:id}" uid="{@xml:id}">
            <xsl:for-each select="$years">
              <xsl:variable name="id" select="concat($part/@xml:id, '-', @id)"/>
              <li class="toc-item toc-year" uid="{$id}">
                <div class="toc-title-box">
                  <a class="internal" href="{$part/@xml:id}.html#{@id}"><span class="title"><xsl:value-of select="@name"/></span></a>
                </div>
                <ul class="structural toc-item-list" id="ptx-toc-group-{$id}" uid="{$id}">
                  <xsl:apply-templates select="$part/chapter[@xml:id=current()/group/unit/@ref]" mode="toc-item"/>
                </ul>
              </li>
            </xsl:for-each>
          </ul>
        </li>
      </xsl:when>
      <xsl:otherwise><xsl:apply-imports/></xsl:otherwise>
    </xsl:choose>
  </xsl:template>

  <xsl:template match="chapter" mode="up-url">
    <xsl:apply-imports/>
    <xsl:variable name="year" select="$units[@ref=current()/@xml:id]/ancestor::year"/>
    <xsl:if test="count($year/../year) &gt; 1">#<xsl:value-of select="$year/@id"/></xsl:if>
  </xsl:template>

  <!-- A direct link to a senior lesson should still identify its level. -->
  <xsl:template match="chapter[parent::part[@xml:id='part-ol' or @xml:id='part-hl']] | section[ancestor::part[@xml:id='part-ol' or @xml:id='part-hl']]" mode="heading-content">
    <span class="lesson-level"><xsl:value-of select="ancestor::part/shorttitle"/></span>
    <xsl:apply-imports/>
  </xsl:template>

  <xsl:template match="part" mode="intermediate">
    <xsl:variable name="part" select="."/>
    <xsl:variable name="years" select="$programmes[@ref=$part/@xml:id]/year"/>
    <xsl:choose>
      <xsl:when test="count($years) &gt; 1">
        <xsl:apply-templates select="." mode="file-wrap">
          <xsl:with-param name="content">
            <section class="part" id="{@xml:id}">
              <h1 class="heading"><span class="title"><xsl:apply-templates select="." mode="title-short"/></span></h1>
              <nav class="school-years" aria-label="Lessons by year">
                <div class="year-nav">
                  <xsl:for-each select="$years">
                    <a href="#{@id}" id="{@id}" aria-controls="topics-{@id}"><xsl:value-of select="@name"/></a>
                  </xsl:for-each>
                </div>
                <xsl:for-each select="$years">
                  <div class="year-topics" id="topics-{@id}" aria-labelledby="{@id}" role="group">
                    <h2><xsl:value-of select="@name"/></h2>
                    <xsl:if test="$part/@xml:id='part-jc' and @id='first-year'">
                      <div class="teaching-order">
                        <h3>Suggested teaching sequence</h3>
                        <p>Work through the chapters in each round in order. Return to earlier work when you need it.</p>
                        <xsl:call-template name="first-year-round"><xsl:with-param name="part" select="$part"/><xsl:with-param name="year" select="."/><xsl:with-param name="round" select="1"/></xsl:call-template>
                        <xsl:call-template name="first-year-round"><xsl:with-param name="part" select="$part"/><xsl:with-param name="year" select="."/><xsl:with-param name="round" select="2"/></xsl:call-template>
                        <xsl:call-template name="first-year-round"><xsl:with-param name="part" select="$part"/><xsl:with-param name="year" select="."/><xsl:with-param name="round" select="3"/></xsl:call-template>
                        <h3>Find a chapter by strand</h3>
                      </div>
                    </xsl:if>
                    <!-- Decode a real chapter from the selected year. -->
                    <xsl:for-each select="group/unit[@example='yes'][not(ancestor::year[@id='first-year'])]">
                      <p class="code-key">
                        <strong><xsl:apply-templates select="." mode="chapter-code"/></strong>
                        <xsl:text> is chapter </xsl:text><xsl:number count="unit"/>
                        <xsl:text> of </xsl:text><xsl:value-of select="$strands[@code=current()/../@strand]/@name"/>
                        <xsl:text> in </xsl:text><xsl:value-of select="../../@name"/>.
                      </p>
                    </xsl:for-each>
                    <xsl:for-each select="group">
                      <xsl:variable name="strand" select="$strands[@code=current()/@strand]/@name"/>
                      <details>
                        <xsl:if test="(position()=1 and not(../@id='first-year')) or $part/@xml:id!='part-jc'"><xsl:attribute name="open">open</xsl:attribute></xsl:if>
                        <summary><xsl:value-of select="$strand"/><xsl:if test="../@id='first-year'"><xsl:text> (</xsl:text><xsl:value-of select="count(unit)"/><xsl:text>)</xsl:text></xsl:if></summary>
                        <ul>
                          <xsl:for-each select="unit">
                            <xsl:variable name="chapter" select="$part/chapter[@xml:id=current()/@ref]"/>
                            <li>
                              <a class="internal" href="{@ref}.html">
                                <span class="unit-code" title="{$strand}, {../../@name}, chapter {position()}"><xsl:choose><xsl:when test="../../@id='first-year'"><xsl:number count="unit"/></xsl:when><xsl:otherwise><xsl:apply-templates select="." mode="chapter-code"/></xsl:otherwise></xsl:choose></span>
                                <span><xsl:apply-templates select="$chapter" mode="title-short"/></span>
                              </a>
                            </li>
                          </xsl:for-each>
                        </ul>
                      </details>
                    </xsl:for-each>
                  </div>
                </xsl:for-each>
              </nav>
              <xsl:apply-templates select="." mode="permalink"/>
            </section>
          </xsl:with-param>
        </xsl:apply-templates>
      </xsl:when>
      <xsl:otherwise><xsl:apply-imports/></xsl:otherwise>
    </xsl:choose>
  </xsl:template>

  <!-- The glossary and its terms are rendered together on Appendix A. -->
  <xsl:template match="appendix[@xml:id='chapter-glossary']/glossary" mode="containing-filename">
    <xsl:apply-templates select=".." mode="containing-filename"/>
  </xsl:template>

  <!-- Name the destinations on the contents page and in the sidebar. -->
  <xsl:template match="book/frontmatter" mode="title-short">Preface and reading guide</xsl:template>
  <xsl:template match="book/backmatter" mode="title-short">Reference</xsl:template>

  <!-- A PreTeXt part contains chapters only. Print keeps the welcome with
       the first lesson. On the web, show it once above the lesson links. -->
  <xsl:template match="part[@xml:id='part-fl']" mode="author-byline">
    <xsl:apply-imports/>
    <div class="introduction" id="fl-welcome">
      <xsl:apply-templates select="chapter/paragraphs[@xml:id='fl-welcome']/p"/>
    </div>
  </xsl:template>
  <xsl:template match="paragraphs[@xml:id='fl-welcome']"/>
  <xsl:template match="paragraphs[@xml:id='fl-welcome']" mode="containing-filename">
    <xsl:apply-templates select="ancestor::part" mode="containing-filename"/>
  </xsl:template>

  <!-- Use the same TY welcome in print, the preface and the online programme page. -->
  <xsl:template match="part[@xml:id='part-ty']" mode="author-byline">
    <xsl:apply-imports/>
    <xsl:apply-templates select="ancestor::book/frontmatter/preface/paragraphs[@xml:id='preface-ty']">
      <xsl:with-param name="heading-level" select="$chunk-heading-level + 1"/>
    </xsl:apply-templates>
  </xsl:template>

  <!-- Bundle the two alternative wordings with each original paragraph. The
       native text, links and maths also work in print and without JavaScript. -->
  <xsl:variable name="ty-passages" select="document('ty-readings.xml')/readings/passage | document('ty-project-readings.xml')/readings/passage"/>
  <xsl:template match="p[starts-with(@xml:id,'ty-')]" mode="permalink">
    <xsl:variable name="reading" select="$ty-passages[@ref=current()/@xml:id]"/>
    <xsl:if test="$reading">
      <span class="ty-wording" hidden="hidden" data-plain="{$reading/plain}" data-formal="{$reading/formal}"></span>
    </xsl:if>
    <xsl:apply-imports/>
  </xsl:template>

  <!-- Keep the mathematical objects, terminology, references and diagrams in
       the book. Only the text between them changes. Empty elements in the
       readings correspond to those same inline objects in source order. -->
  <xsl:variable name="reading-lessons" select="document('statistics-readings.xml')/readings/lesson | document('activity-readings.xml')/readings/lesson"/>
  <xsl:template match="p[@xml:id]/text()">
    <xsl:variable name="reading" select="$reading-lessons/passage[@ref=current()/../@xml:id]"/>
    <xsl:choose>
      <xsl:when test="$reading">
        <xsl:variable name="n" select="count(preceding-sibling::*[not(self::idx)])"/>
        <span class="reading-text" data-plain="{$reading/plain/text()[count(preceding-sibling::*)=$n]}" data-formal="{$reading/formal/text()[count(preceding-sibling::*)=$n]}"><xsl:value-of select="."/></span>
      </xsl:when>
      <xsl:otherwise><xsl:apply-imports/></xsl:otherwise>
    </xsl:choose>
  </xsl:template>

  <!-- In these passages, sentence punctuation belongs to the wording.
       Leave it outside MathJax so a question can become two short sentences. -->
  <xsl:template match="p[@xml:id]/m" mode="get-clause-punctuation-mark">
    <xsl:if test="not($reading-lessons/passage[@ref=current()/../@xml:id])">
      <xsl:apply-imports/>
    </xsl:if>
  </xsl:template>

  <xsl:template name="reading-assets">
    <link rel="stylesheet" href="external/reading.css?v=1"/>
    <script defer="defer" src="external/reading.js?v=1"></script>
  </xsl:template>
  <xsl:template match="section" mode="file-wrap-head-post">
    <xsl:apply-imports/>
    <xsl:if test="$reading-lessons[@ref=current()/@xml:id]">
      <xsl:call-template name="reading-assets"/>
    </xsl:if>
  </xsl:template>

  <!-- Load these only on TY pages, including in an ordinary local web build. -->
  <xsl:template match="part[@xml:id='part-ty'] | chapter/introduction[ancestor::part[@xml:id='part-ty']] | section[ancestor::part[@xml:id='part-ty']]" mode="file-wrap-head-post">
    <xsl:apply-imports/>
    <xsl:call-template name="reading-assets"/>
    <link rel="stylesheet" href="external/ty-display.css?v=4"/>
    <script defer="defer" src="external/ty-display.js?v=4"></script>
    <xsl:if test="@xml:id='ty-news-story'">
      <link rel="stylesheet" href="external/ty-unit-pairs.css?v=1"/>
      <script defer="defer" src="external/ty-unit-pairs.js?v=1"></script>
    </xsl:if>
  </xsl:template>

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

  <!-- Enhance only the introduction to complex numbers. The illustrated lesson remains usable without scripts and in print. -->
  <xsl:template match="section[@xml:id='complex-intro']" mode="permalink">
    <xsl:apply-imports/>
    <script defer="defer" src="external/interactives/complex-intro.js?v=2"></script>
  </xsl:template>

  <!-- Fit both counting activities to their content, including narrow phone screens. -->
  <xsl:template match="interactive[@xml:id='looking-counting-app' or @xml:id='looking-multiples-app']" mode="iframe-interactive">
    <xsl:apply-imports/>
    <script>
      (() => {
        const frame = document.currentScript.parentElement.querySelector("iframe");
        const origin = new URL(frame.src).origin;
        window.addEventListener("message", (event) => {
          if (event.origin !== origin || event.source !== frame.contentWindow) return;
          const size = event.data;
          if (frame.id === "looking-multiples-app" &amp;&amp; size?.type === "wcm-skip-count") {
            const link = frame.closest("figure")?.querySelector("figcaption a.external");
            if (link &amp;&amp; [size.step, size.shown].every(n => Number.isInteger(n) &amp;&amp; n >= 1 &amp;&amp; n &lt;= 12)) {
              const url = new URL(link.href);
              url.search = new URLSearchParams({step: size.step, shown: size.shown});
              link.href = url.href;
            }
            return;
          }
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
  <!-- The multiples lesson uses the same diagram on paper, offline and while the counters load. -->
  <xsl:template match="image[@xml:id='multiples-counters']">
    <div id="groups-in-book">
      <div class="groups-on-paper"><xsl:apply-imports/></div>
    </div>
    <script defer="defer" src="external/interactives/multiples.js"></script>
  </xsl:template>
  <!-- Probability 51 stays native in print. The web edition alone makes this
       glossary a closed, keyboard-operable disclosure; no scripts are needed. -->
  <xsl:template match="assemblage[@xml:id='p51-word-world']">
    <details class="p51-word-world" id="{@xml:id}">
      <summary><xsl:apply-templates select="title/node()"/></summary>
      <div class="p51-word-definitions">
        <xsl:apply-templates select="*[not(self::title)]"/>
      </div>
    </details>
  </xsl:template>

  <xsl:template match="assemblage[@xml:id='p51-word-world']/ul/li/p/term">
    <xsl:variable name="line" select="normalize-space(..)"/>
    <xsl:variable name="kind">
      <xsl:choose>
        <xsl:when test="contains($line, '(Maths):')">maths</xsl:when>
        <xsl:when test="contains($line, '(Thinking):')">thinking</xsl:when>
        <xsl:when test="contains($line, '(Instruction):')">instruction</xsl:when>
        <xsl:otherwise>plain</xsl:otherwise>
      </xsl:choose>
    </xsl:variable>
    <span class="p51-word-term p51-word-{$kind}"><xsl:apply-imports/></span>
  </xsl:template>

  <!-- A native exercise is the single source for the paper questions and web cards.
       The input is optional; the native disclosure works by touch and keyboard. -->
  <xsl:template match="exercise[@xml:id='atomic-over-to-you-addition']">
    <div class="atomic-practice" id="{@xml:id}">
      <h3><xsl:apply-templates select="title/node()"/></h3>
      <p class="atomic-instruction">Enter a value, then flip.</p>
      <div class="atomic-grid">
        <xsl:variable name="solutions" select="solution/ol/li"/>
        <xsl:for-each select="statement/ol/li">
          <xsl:variable name="i" select="position()"/>
          <article class="atomic-card" data-expected="{substring-before(substring-after($solutions[$i]/p[last()]/m, 'x='), '}')}">
            <details>
              <summary aria-label="Question {$i}: show or hide worked solution">
                <span class="atomic-equation"><xsl:apply-templates select="p/m"/></span>
                <span class="atomic-flip" aria-hidden="true">↻</span>
              </summary>
              <div class="atomic-working">
                <xsl:apply-templates select="$solutions[$i]/p"/>
              </div>
            </details>
            <label class="atomic-attempt"><span>x =</span>
              <input type="text" inputmode="decimal" autocomplete="off" aria-label="Your answer to question {$i}"/>
            </label>
            <output class="atomic-feedback" aria-live="polite" hidden="hidden"></output>
          </article>
        </xsl:for-each>
      </div>
      <p class="atomic-screenshot" hidden="hidden" aria-live="polite">6/6 checked. Screenshot if your teacher requests it.</p>
    </div>
    <script defer="defer" src="external/atomic-cards.js?v=2"></script>
  </xsl:template>

  <!-- Plain-language chapter labels and a dependency-aware first-year journey.
       Round membership is stored with each canonical unit; source order sets the sequence. -->
  <xsl:template name="first-year-round">
    <xsl:param name="part"/>
    <xsl:param name="year"/>
    <xsl:param name="round"/>
    <details open="open" class="teaching-round">
      <summary>Round <xsl:value-of select="$round"/></summary>
      <ul>
        <xsl:for-each select="$part/chapter[@xml:id=$year/group/unit[@round=$round]/@ref]">
          <xsl:variable name="chapter" select="."/>
          <xsl:variable name="unit" select="$year/group/unit[@ref=$chapter/@xml:id]"/>
          <li><a href="{@xml:id}.html" class="internal">
            <span class="unit-code teaching-strand">
              <xsl:choose>
                <xsl:when test="$unit/../@strand='N'">Number</xsl:when>
                <xsl:when test="$unit/../@strand='AF'">Algebra</xsl:when>
                <xsl:when test="$unit/../@strand='GT'">Geometry</xsl:when>
                <xsl:when test="$unit/../@strand='SP'">Statistics</xsl:when>
              </xsl:choose>
              <xsl:text> </xsl:text><xsl:for-each select="$unit"><xsl:number count="unit"/></xsl:for-each>
            </span>
            <span><xsl:apply-templates select="$chapter" mode="title-short"/></span>
          </a></li>
        </xsl:for-each>
      </ul>
    </details>
  </xsl:template>

</xsl:stylesheet>
