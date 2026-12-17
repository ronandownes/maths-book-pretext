<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:variable name="programmes" select="document('years.xml')/programmes/programme"/>
  <xsl:variable name="units" select="$programmes/year/group/unit | $programmes/group/unit"/>

  <!-- Assign the number before PreTeXt numbers sections, examples and cross-references. -->
  <xsl:template match="part/chapter" mode="division-serial-number">
    <xsl:variable name="unit" select="$units[@ref=current()/@xml:id]"/>
    <xsl:choose>
      <xsl:when test="$unit"><xsl:value-of select="$unit/@code"/></xsl:when>
      <xsl:when test="parent::part/@xml:id='part-lca'">LCA<xsl:number/></xsl:when>
      <xsl:when test="parent::part/@xml:id='part-l2lp'">L2P<xsl:number/></xsl:when>
      <xsl:when test="parent::part/@xml:id='part-l1lp'">L1P<xsl:number/></xsl:when>
      <xsl:otherwise><xsl:apply-imports/></xsl:otherwise>
    </xsl:choose>
  </xsl:template>
</xsl:stylesheet>
