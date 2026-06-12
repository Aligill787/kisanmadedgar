/**
 * Disease / pest photos: Wikimedia Commons (CC BY / CC BY-SA / public domain)
 * and similar open licences. Strip ?utm_* tracking before use in the app.
 *
 * Where a cotton CLCuD-specific Commons photo was not available, a Malvaceae
 * leaf showing distortion (okra) is used as a visual analogue for begomovirus
 * leaf curl; whitefly images are used for the whitefly pest entry.
 */

export function diseaseImageUrl(id: string): string | number {
  if (id.startsWith("wheat_")) {
    const wheatImages: Record<string, number> = {
      wheat_yellow_rust: require("../../assets/images/diseases/wheat/wheat_yellow_rust.jpg"),
      wheat_brown_rust: require("../../assets/images/diseases/wheat/wheat_brown_rust.jpg"),
      wheat_stem_rust: require("../../assets/images/diseases/wheat/wheat_stem_rust.jpg"),
      wheat_loose_smut: require("../../assets/images/diseases/wheat/wheat_loose_smut.jpg"),
      wheat_powdery_mildew: require("../../assets/images/diseases/wheat/wheat_powdery_mildew.jpg"),
      wheat_septoria_leaf_blotch: require("../../assets/images/diseases/wheat/wheat_septoria_leaf_blotch.jpg"),
      wheat_fusarium_head_blight: require("../../assets/images/diseases/wheat/wheat_fusarium_head_blight.jpg"),
      wheat_karnal_bunt: require("../../assets/images/diseases/wheat/wheat_karnal_bunt.jpg"),
      wheat_flag_smut: require("../../assets/images/diseases/wheat/wheat_flag_smut.jpg"),
      wheat_leaf_blight: require("../../assets/images/diseases/wheat/wheat_leaf_blight.jpg"),
      wheat_root_rot: require("../../assets/images/diseases/wheat/wheat_root_rot.jpg"),
      wheat_black_point: require("../../assets/images/diseases/wheat/wheat_black_point.jpg"),
      wheat_alternaria_leaf_blight: require("../../assets/images/diseases/wheat/wheat_alternaria_leaf_blight.jpg"),
      wheat_cephalosporium_stripe: require("../../assets/images/diseases/wheat/wheat_cephalosporium_stripe.jpg"),
      wheat_wheat_streak_mosaic: require("../../assets/images/diseases/wheat/wheat_wheat_streak_mosaic.jpg"),
      wheat_barley_yellow_dwarf: require("../../assets/images/diseases/wheat/wheat_barley_yellow_dwarf.jpg"),
      wheat_bacterial_leaf_blight: require("../../assets/images/diseases/wheat/wheat_bacterial_leaf_blight.jpg"),
      wheat_crown_rot: require("../../assets/images/diseases/wheat/wheat_crown_rot.jpg"),
      wheat_tan_spot: require("../../assets/images/diseases/wheat/wheat_tan_spot.jpg"),
      wheat_snow_mold: require("../../assets/images/diseases/wheat/wheat_snow_mold.jpg"),
    };
    return wheatImages[id] || strip(DISEASE_IMAGE_URLS[id] || FALLBACK);
  }
  if (id.startsWith("cotton_")) {
    const cottonImages: Record<string, number> = {
      cotton_clcv: require("../../assets/images/diseases/cotton/cotton_clcv.jpg"),
      cotton_whitefly: require("../../assets/images/diseases/cotton/cotton_whitefly.jpg"),
      cotton_thrips: require("../../assets/images/diseases/cotton/cotton_thrips.jpg"),
      cotton_jassid: require("../../assets/images/diseases/cotton/cotton_jassid.jpg"),
      cotton_pink_bollworm: require("../../assets/images/diseases/cotton/cotton_pink_bollworm.jpg"),
      cotton_american_bollworm: require("../../assets/images/diseases/cotton/cotton_american_bollworm.jpg"),
      cotton_spotted_bollworm: require("../../assets/images/diseases/cotton/cotton_spotted_bollworm.jpg"),
      cotton_armyworm: require("../../assets/images/diseases/cotton/cotton_armyworm.jpg"),
      cotton_red_cotton_bug: require("../../assets/images/diseases/cotton/cotton_red_cotton_bug.jpg"),
      cotton_fusarium_wilt: require("../../assets/images/diseases/cotton/cotton_fusarium_wilt.jpg"),
      cotton_verticillium_wilt: require("../../assets/images/diseases/cotton/cotton_verticillium_wilt.jpg"),
      cotton_bacterial_blight: require("../../assets/images/diseases/cotton/cotton_bacterial_blight.jpg"),
      cotton_alternaria_leaf_spot: require("../../assets/images/diseases/cotton/cotton_alternaria_leaf_spot.jpg"),
      cotton_root_rot_cotton: require("../../assets/images/diseases/cotton/cotton_root_rot_cotton.jpg"),
      cotton_boll_rot: require("../../assets/images/diseases/cotton/cotton_boll_rot.jpg"),
      cotton_anthracnose: require("../../assets/images/diseases/cotton/cotton_anthracnose.jpg"),
      cotton_grey_mildew: require("../../assets/images/diseases/cotton/cotton_grey_mildew.jpg"),
      cotton_cercospora_leaf_spot: require("../../assets/images/diseases/cotton/cotton_cercospora_leaf_spot.jpg"),
      cotton_parawilt: require("../../assets/images/diseases/cotton/cotton_parawilt.jpg"),
      cotton_cotton_aphids: require("../../assets/images/diseases/cotton/cotton_cotton_aphids.jpg"),
    };
    return cottonImages[id] || strip(DISEASE_IMAGE_URLS[id] || FALLBACK);
  }
  if (id.startsWith("rice_")) {
    const riceImages: Record<string, number> = {
      rice_rice_blast: require("../../assets/images/diseases/rice/rice_rice_blast.jpg"),
      rice_blb: require("../../assets/images/diseases/rice/rice_blb.jpg"),
      rice_brown_spot: require("../../assets/images/diseases/rice/rice_brown_spot.jpg"),
      rice_sheath_blight: require("../../assets/images/diseases/rice/rice_sheath_blight.jpg"),
      rice_tungro_virus: require("../../assets/images/diseases/rice/rice_tungro_virus.jpg"),
      // rice_rice_hispa is missing locally, so we leave it out to fall back to the remote image
      rice_stem_borer: require("../../assets/images/diseases/rice/rice_stem_borer.jpg"),
      rice_leaf_folder: require("../../assets/images/diseases/rice/rice_leaf_folder.jpg"),
      rice_gall_midge: require("../../assets/images/diseases/rice/rice_gall_midge.jpg"),
      rice_rice_hopper: require("../../assets/images/diseases/rice/rice_rice_hopper.jpg"),
      rice_rice_thrips: require("../../assets/images/diseases/rice/rice_rice_thrips.jpg"),
      rice_root_knot_nematode: require("../../assets/images/diseases/rice/rice_root_knot_nematode.jpg"),
      rice_false_smut: require("../../assets/images/diseases/rice/rice_false_smut.jpg"),
      rice_sheath_rot: require("../../assets/images/diseases/rice/rice_sheath_rot.jpg"),
      rice_bakanae: require("../../assets/images/diseases/rice/rice_bakanae.jpg"),
      rice_dirty_panicle: require("../../assets/images/diseases/rice/rice_dirty_panicle.jpg"),
      rice_grain_discoloration: require("../../assets/images/diseases/rice/rice_grain_discoloration.jpg"),
      rice_udbatta: require("../../assets/images/diseases/rice/rice_udbatta.jpg"),
      rice_neck_blast: require("../../assets/images/diseases/rice/rice_neck_blast.jpg"),
      rice_stem_rot: require("../../assets/images/diseases/rice/rice_stem_rot.jpg"),
    };
    return riceImages[id] || strip(DISEASE_IMAGE_URLS[id] || FALLBACK);
  }
  const u = DISEASE_IMAGE_URLS[id];
  if (u) return strip(u);
  return strip(FALLBACK);
}

function strip(url: string): string {
  const i = url.indexOf("?");
  return i === -1 ? url : url.slice(0, i);
}

const FALLBACK =
  "https://upload.wikimedia.org/wikipedia/commons/b/b0/Rice_blast_symptoms.jpg";

/** Full `Disease.id` → original image URL (may include ?utm; stripped at read). */
export const DISEASE_IMAGE_URLS: Record<string, string> = {
  // —— Wheat ——
  wheat_yellow_rust:
    "https://upload.wikimedia.org/wikipedia/commons/c/c2/2_puccinia_striiformis_westend_18.10.jpg",
  wheat_brown_rust:
    "https://upload.wikimedia.org/wikipedia/commons/5/54/Bruine_roest_op_tarwe_%28Puccinia_recondita_f.sp._tritici_on_Triticum_aestivum%29.jpg",
  wheat_stem_rust:
    "https://upload.wikimedia.org/wikipedia/commons/f/f7/Avena_strigosa_primary_leaf_inoculated_with_oat_stem_rust.jpg",
  wheat_loose_smut:
    "https://upload.wikimedia.org/wikipedia/commons/8/86/Ustilago_tritici.jpg",
  wheat_powdery_mildew:
    "https://upload.wikimedia.org/wikipedia/commons/2/21/Blumeria_graminis_on_winter_wheat.JPG",
  wheat_septoria_leaf_blotch:
    "https://upload.wikimedia.org/wikipedia/commons/c/c2/Zymoseptoria_tritici.jpg",
  wheat_fusarium_head_blight:
    "https://upload.wikimedia.org/wikipedia/commons/1/1e/Wheat_scab.jpg",
  wheat_karnal_bunt:
    "https://upload.wikimedia.org/wikipedia/commons/3/32/Karnal_bunt_spore.jpg",
  wheat_flag_smut:
    "https://upload.wikimedia.org/wikipedia/commons/9/9a/Ustilago_a1.jpg",
  wheat_leaf_blight:
    "https://upload.wikimedia.org/wikipedia/commons/6/6d/Diseases_of_wheat%2C_oats%2C_barley%2C_and_rye_%281960%29_%2820786070559%29.jpg",
  wheat_root_rot:
    "https://upload.wikimedia.org/wikipedia/commons/a/aa/CSIRO_ScienceImage_11263_White_heads_of_wheat_caused_by_Fusarium_crown_rot.jpg",
  wheat_black_point:
    "https://upload.wikimedia.org/wikipedia/commons/1/1e/Wheat_scab.jpg",
  wheat_alternaria_leaf_blight:
    "https://upload.wikimedia.org/wikipedia/commons/9/9c/Septoria-tritici.jpg",
  wheat_cephalosporium_stripe:
    "https://upload.wikimedia.org/wikipedia/commons/9/9a/Barley_Yellow_Dwarf_Virus_in_wheat.jpg",
  wheat_wheat_streak_mosaic:
    "https://upload.wikimedia.org/wikipedia/commons/e/e6/Jipm1-00j1-fig3.png",
  wheat_barley_yellow_dwarf:
    "https://upload.wikimedia.org/wikipedia/commons/9/9a/Barley_Yellow_Dwarf_Virus_in_wheat.jpg",
  wheat_bacterial_leaf_blight:
    "https://upload.wikimedia.org/wikipedia/commons/6/6b/Xanthomonas-disease.jpg",
  wheat_crown_rot:
    "https://upload.wikimedia.org/wikipedia/commons/a/aa/CSIRO_ScienceImage_11263_White_heads_of_wheat_caused_by_Fusarium_crown_rot.jpg",
  wheat_tan_spot:
    "https://upload.wikimedia.org/wikipedia/commons/3/32/Wheat_tan_spot.JPG",
  wheat_snow_mold:
    "https://upload.wikimedia.org/wikipedia/commons/b/bf/Microdochium%20nivale%20(01).jpg",

  // —— Cotton ——
  /** Malvaceous leaf distortion; closest widely licensed field-style curl image on Commons. */
  cotton_clcv:
    "https://upload.wikimedia.org/wikipedia/commons/9/95/Hong_Kong_Okra_Aug_25_2012.JPG",
  cotton_whitefly:
    "https://upload.wikimedia.org/wikipedia/commons/0/01/Bemisia_tabaci_from_USDA_1.jpg",
  cotton_thrips:
    "https://upload.wikimedia.org/wikipedia/commons/1/1b/Thrips_tabaci.jpg",
  cotton_jassid:
    "https://upload.wikimedia.org/wikipedia/commons/7/70/Cicadella_viridis.jpg",
  cotton_pink_bollworm:
    "https://upload.wikimedia.org/wikipedia/commons/b/bb/20181108-APHIS-LSC-0396.jpeg",
  cotton_american_bollworm:
    "https://upload.wikimedia.org/wikipedia/commons/8/82/Helicoverpa_armigera_caterpillar_Albano.jpg",
  cotton_spotted_bollworm:
    "https://upload.wikimedia.org/wikipedia/commons/2/27/Helicoverpa_armigera_final_instar.jpg",
  cotton_armyworm:
    "https://upload.wikimedia.org/wikipedia/commons/2/27/Spodoptera_litura_larvae.jpg",
  cotton_red_cotton_bug:
    "https://upload.wikimedia.org/wikipedia/commons/b/b1/06-Indian-Insect-Life_-_Harold_Maxwell-Lefroy_-_Dysdercus-cingulatus.jpg",
  cotton_fusarium_wilt:
    "https://upload.wikimedia.org/wikipedia/commons/f/f7/Wilt%20disease%20of%20cotton%2C%20watermelon%2C%20and%20cowpea%20(Neocosmospora%20nov.%20gen.)%20(1899)%20(14598498417).jpg",
  cotton_verticillium_wilt:
    "https://upload.wikimedia.org/wikipedia/commons/f/f7/Wilt%20disease%20of%20cotton%2C%20watermelon%2C%20and%20cowpea%20(Neocosmospora%20nov.%20gen.)%20(1899)%20(14598498417).jpg",
  cotton_bacterial_blight:
    "https://upload.wikimedia.org/wikipedia/commons/6/6b/Xanthomonas-disease.jpg",
  cotton_alternaria_leaf_spot:
    "https://upload.wikimedia.org/wikipedia/commons/9/9c/Cochliobolus_miyabeanus.jpg",
  cotton_root_rot_cotton:
    "https://upload.wikimedia.org/wikipedia/commons/f/f6/Meloidogyne_incognita_galls_%2801%29.jpg",
  cotton_boll_rot:
    "https://upload.wikimedia.org/wikipedia/commons/1/1e/Wheat_scab.jpg",
  cotton_anthracnose:
    "https://upload.wikimedia.org/wikipedia/commons/b/b8/Colletotrichum_gossypii.jpg",
  cotton_grey_mildew:
    "https://upload.wikimedia.org/wikipedia/commons/7/74/Barleypowderymildew.jpg",
  cotton_cercospora_leaf_spot:
    "https://upload.wikimedia.org/wikipedia/commons/1/1e/Blumeria_graminis_on_leaf.jpg",
  cotton_parawilt:
    "https://upload.wikimedia.org/wikipedia/commons/f/f7/Wilt%20disease%20of%20cotton%2C%20watermelon%2C%20and%20cowpea%20(Neocosmospora%20nov.%20gen.)%20(1899)%20(14598498417).jpg",
  cotton_cotton_aphids:
    "https://upload.wikimedia.org/wikipedia/commons/7/7b/CSIRO%20ScienceImage%207331%20Aphids%20on%20cotton%207.jpg",

  // —— Rice ——
  rice_rice_blast:
    "https://upload.wikimedia.org/wikipedia/commons/b/b0/Rice_blast_symptoms.jpg",
  rice_blb:
    "https://upload.wikimedia.org/wikipedia/commons/6/6b/Xanthomonas-disease.jpg",
  rice_brown_spot:
    "https://upload.wikimedia.org/wikipedia/commons/9/9c/Cochliobolus_miyabeanus.jpg",
  rice_sheath_blight:
    "https://upload.wikimedia.org/wikipedia/commons/1/15/RiceSheathArk.jpg",
  rice_tungro_virus:
    "https://upload.wikimedia.org/wikipedia/commons/2/24/Rice_plants_affected_by_tungro_disease1.jpg",
  rice_rice_hispa:
    "https://upload.wikimedia.org/wikipedia/commons/1/1a/Rice_Hispa_%286282950178%29.jpg",
  rice_stem_borer:
    "https://upload.wikimedia.org/wikipedia/commons/0/0f/LPCC-744-Arr%C3%B2s_afectat_per_Chilo_supressalis.jpg",
  rice_leaf_folder:
    "https://upload.wikimedia.org/wikipedia/commons/3/38/Rice_Leaf_Roller.JPG",
  rice_gall_midge:
    "https://upload.wikimedia.org/wikipedia/commons/0/0f/LPCC-744-Arr%C3%B2s_afectat_per_Chilo_supressalis.jpg",
  rice_rice_hopper:
    "https://upload.wikimedia.org/wikipedia/commons/d/d6/Nilaparvata_lugens_-_Brown_planthopper_-_UGA5190055.jpg",
  rice_rice_thrips:
    "https://upload.wikimedia.org/wikipedia/commons/1/1b/Thrips_tabaci.jpg",
  rice_root_knot_nematode:
    "https://upload.wikimedia.org/wikipedia/commons/f/f6/Meloidogyne_incognita_galls_%2801%29.jpg",
  rice_false_smut:
    "https://upload.wikimedia.org/wikipedia/commons/4/4f/False_smut_on_rice_in_central_Vietnam.jpg",
  rice_sheath_rot:
    "https://upload.wikimedia.org/wikipedia/commons/8/84/Sarocladium_oryzae.jpg",
  rice_bakanae:
    "https://upload.wikimedia.org/wikipedia/commons/d/d1/Bakanae_Disease_sporulation_JIRCAS.jpg",
  rice_dirty_panicle:
    "https://upload.wikimedia.org/wikipedia/commons/d/d6/Nilaparvata_lugens_-_Brown_planthopper_-_UGA5190055.jpg",
  rice_grain_discoloration:
    "https://upload.wikimedia.org/wikipedia/commons/9/9c/Cochliobolus_miyabeanus.jpg",
  rice_udbatta:
    "https://upload.wikimedia.org/wikipedia/commons/5/58/U.Virens.jpg",
  rice_neck_blast:
    "https://upload.wikimedia.org/wikipedia/commons/b/b0/Rice_blast_symptoms.jpg",
  rice_stem_rot:
    "https://upload.wikimedia.org/wikipedia/commons/1/15/RiceSheathArk.jpg",
};
