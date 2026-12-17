<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:variable name="strands" select="document('years.xml')/programmes/strand"/>
  <xsl:variable name="programmes" select="document('years.xml')/programmes/programme"/>
  <xsl:variable name="units" select="$programmes/year/group/unit | $programmes/group/unit"/>

  <!-- First digit = year, all remaining digits = position within this strand.
       A yearless programme has no year digit. Leave room for a tenth unit. -->
  <xsl:template match="unit" mode="chapter-code">
    <xsl:value-of select="../@strand"/>
    <xsl:value-of select="ancestor::year/@digit"/>
    <xsl:number count="unit"/>
  </xsl:template>

  <!-- Assign the number before PreTeXt numbers sections, examples and cross-references. -->
  <xsl:template match="part/chapter" mode="division-serial-number">
    <xsl:variable name="unit" select="$units[@ref=current()/@xml:id]"/>
    <xsl:choose>
      <xsl:when test="$unit"><xsl:apply-templates select="$unit" mode="chapter-code"/></xsl:when>
      <xsl:when test="parent::part/@xml:id='part-lca'">LCA<xsl:number/></xsl:when>
      <xsl:when test="parent::part/@xml:id='part-l2lp'">L2P<xsl:number/></xsl:when>
      <xsl:when test="parent::part/@xml:id='part-l1lp'">L1P<xsl:number/></xsl:when>
      <xsl:otherwise><xsl:apply-imports/></xsl:otherwise>
    </xsl:choose>
  </xsl:template>
</xsl:stylesheet>
