<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:import href="core/pretext-latex.xsl"/>
  <xsl:include href="year-numbers.xsl"/>
  <!-- Keep the printed contents to programmes, years and chapters. -->
  <xsl:variable name="latex-toc-level" select="0"/>

  <!-- Latin Modern Roman lacks these literal symbols, including those in
       the geometry appendix. Keep source wording and use the maths glyphs. -->
  <xsl:template name="font-xelatex-style">
    <xsl:text>\usepackage{newunicodechar}
\newunicodechar{⁴}{\textsuperscript{4}}
\newunicodechar{⁷}{\textsuperscript{7}}
\newunicodechar{≠}{\ensuremath{\ne}}
\newunicodechar{π}{\ensuremath{\pi}}
\newunicodechar{∠}{\ensuremath{\angle}}
\newunicodechar{∆}{\ensuremath{\triangle}}
\newunicodechar{α}{\ensuremath{\alpha}}
\newunicodechar{≤}{\ensuremath{\le}}
\newunicodechar{∴}{\ensuremath{\therefore}}
\newunicodechar{′}{\ensuremath{{}^{\prime}}}
\newunicodechar{⊥}{\ensuremath{\perp}}
\newunicodechar{∩}{\ensuremath{\cap}}
</xsl:text>
  </xsl:template>

  <!-- Align the book codes in one column and give the year headings more weight. -->
  <xsl:template name="titletoc-chapter-style">
    <xsl:text>\usepackage{needspace}
\titlecontents{chapter}[3.7em]{\contentsmargin{1.8em}\addvspace{.25em}\contentsfont}%
{\contentslabel[\thecontentslabel\ptxappendixperiodchapter]{3.7em}}{\hspace*{-3.7em}}%
{\hfill\thecontentspage}%
</xsl:text>
  </xsl:template>

  <!-- Keep headings with the first few entries as the book grows. -->
  <xsl:template match="part" mode="latex-division-heading">
    <xsl:text>\addtocontents{toc}{\protect\Needspace{155pt}}&#10;</xsl:text>
    <xsl:apply-imports/>
  </xsl:template>

  <xsl:template match="backmatter/references" mode="latex-division-heading">
    <xsl:text>\clearpage\pagestyle{plain}&#10;</xsl:text>
    <xsl:apply-imports/>
  </xsl:template>

  <!-- Change only the displayed chapter label. Hyperref keeps its unique counters. -->
  <xsl:template match="part/chapter" mode="latex-division-heading">
    <xsl:variable name="unit" select="$units[@ref=current()/@xml:id]"/>
    <xsl:if test="count($unit/../../../year) &gt; 1 and $unit/@ref = $unit/../../group[1]/unit[1]/@ref">
      <xsl:text>\addtocontents{toc}{\protect\Needspace{80pt}\protect\par\protect\bigskip\protect\noindent\protect\textbf{\protect\large </xsl:text>
      <xsl:value-of select="$unit/../../@name"/>
      <xsl:text>}\protect\par\protect\nobreak}&#10;</xsl:text>
    </xsl:if>
    <xsl:text>\renewcommand{\thechapter}{</xsl:text>
    <xsl:apply-templates select="." mode="serial-number"/>
    <xsl:text>}&#10;</xsl:text>
    <xsl:apply-imports/>
    <!-- An explicit PDF destination, following the native chapter heading.
         Used to extract this exact chapter from the single print build. -->
    <xsl:text>\hypertarget{wc-chapter-</xsl:text>
    <xsl:value-of select="@xml:id"/>
    <xsl:text>}{}&#10;</xsl:text>
  </xsl:template>
</xsl:stylesheet>
