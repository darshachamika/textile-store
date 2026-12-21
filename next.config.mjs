export default process.env.LUMA_PREVIEW==="1" ? {output:"export"} :
  process.env.LUMA_AZURE_BUILD==="1" ? {output:"standalone"} : {}
