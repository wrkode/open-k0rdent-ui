// A stylized world map SVG component for use in the ClusterMap
export default function WorldMap() {
  return (
    <svg 
      width="100%" 
      height="100%" 
      viewBox="0 0 100 80" 
      preserveAspectRatio="xMidYMid meet"
      className="text-gray-700"
    >
      {/* Base map background */}
      <rect x="0" y="0" width="100" height="80" fill="#f8fafc" />
      
      {/* Ocean texture */}
      <g fill="none" stroke="#cbd5e1" strokeWidth="0.05" opacity="0.5">
        {[5, 15, 25, 35, 45, 55, 65, 75].map((y) => (
          <path 
            key={`wave-${y}`} 
            d={`M0,${y} Q10,${y+1} 20,${y} Q30,${y-1} 40,${y} Q50,${y+1} 60,${y} Q70,${y-1} 80,${y} Q90,${y+1} 100,${y}`}
          />
        ))}
      </g>
      
      {/* Grid lines for a tech feel */}
      <g stroke="#cbd5e1" strokeWidth="0.1" opacity="0.3">
        {/* Latitude lines */}
        {[10, 20, 30, 40, 50, 60, 70].map((y) => (
          <line key={`lat-${y}`} x1="0" y1={y} x2="100" y2={y} />
        ))}
        
        {/* Longitude lines */}
        {[10, 20, 30, 40, 50, 60, 70, 80, 90].map((x) => (
          <line key={`lon-${x}`} x1={x} y1="0" x2={x} y2="80" />
        ))}
      </g>
      
      {/* Stylized world map - detailed for a light theme UI */}
      <g fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.3">
        {/* North America - more detailed shape */}
        <path d="M8,14 Q9,12 11,10 Q13,8 15,8 Q17,9 19,10 Q21,11 22,13 Q24,14 25,16 Q26,18 27,20 Q28,22 28,24 Q29,26 29,28 Q28,30 27,32 Q26,34 24,36 Q22,38 20,40 Q18,41 16,42 Q14,41 12,40 Q10,38 8,36 Q6,34 5,32 Q4,30 3,28 Q3,25 4,22 Q5,19 6,16 Q7,15 8,14 Z" />
        
        {/* Alaska */}
        <path d="M2,14 Q4,12 6,10 Q8,9 10,10 Q11,11 12,12 Q11,14 10,15 Q8,16 6,17 Q4,16 3,15 Q2,14 2,14 Z" />
        
        {/* Great Lakes */}
        <path d="M16,29 Q17,28 18,28 Q19,29 19,30 Q18,31 17,31 Q16,30 16,29 Z" />
        <path d="M19,27 Q20,26 21,26 Q22,27 22,28 Q21,29 20,29 Q19,28 19,27 Z" />
        <path d="M21,29 Q22,28 23,28 Q24,29 24,30 Q23,31 22,31 Q21,30 21,29 Z" />
        
        {/* Canada's northern islands */}
        <path d="M20,15 Q21,14 22,14 Q23,15 23,16 Q22,17 21,17 Q20,16 20,15 Z" />
        <path d="M23,13 Q24,12 25,12 Q26,13 26,14 Q25,15 24,15 Q23,14 23,13 Z" />
        <path d="M26,11 Q27,10 28,10 Q29,11 29,12 Q28,13 27,13 Q26,12 26,11 Z" />
        
        {/* US/Canada border */}
        <path d="M9,20 Q11,19 13,19 Q15,20 17,21 Q19,22 21,22 Q23,21 25,20" stroke="#94a3b8" strokeWidth="0.4" fill="none" />
        
        {/* US East Coast detail */}
        <path d="M26,28 Q27,29 27,30 Q28,32 27,34 Q26,35 24,36" stroke="#94a3b8" strokeWidth="0.2" fill="none" />
        
        {/* Central America - more detailed */}
        <path d="M19.5,40 Q20,39 20.5,39 Q21,39 21.5,39.5 Q22,40 22.5,41 Q23,42 23,43 Q22.5,43.5 22,43 Q21.5,42 21,41 Q20.5,41 20,41 Q19,40.5 19.5,40 Z" />
        
        {/* Caribbean Islands */}
        <path d="M24,38 Q25,37.5 25.5,38 Q26,38.5 25.5,39 Q25,39.5 24.5,39 Q24,38.5 24,38 Z" />
        <path d="M26,40 Q26.5,39.5 27,39.5 Q27.5,40 27,40.5 Q26.5,41 26,40.5 Q25.5,40 26,40 Z" />
        
        {/* South America - more detailed with Andes */}
        <path d="M21,44 Q22,43 23,42 Q25,41 26,42 Q28,43 29,45 Q30,47 31,49 Q32,51 32,54 Q31,57 30,60 Q28,63 26,65 Q24,67 22,68 Q20,67 18,65 Q16,63 15,60 Q14,57 14,54 Q14,51 15,48 Q16,45 18,43 Q20,42 21,44 Z" />
        
        {/* Andes Mountains */}
        <path d="M23,45 Q24,47 25,50 Q26,53 26,56 Q25,59 24,62" stroke="#94a3b8" strokeWidth="0.4" fill="none" />
        
        {/* Greenland - more accurate shape */}
        <path d="M35,8 Q37,6 39,5 Q41,4 43,4 Q45,5 47,6 Q48,8 48,10 Q47,12 46,13 Q44,14 42,15 Q40,15 38,14 Q36,13 35,11 Q34,10 35,8 Z" />
        
        {/* Iceland */}
        <path d="M42,19 Q43,18 44,18 Q45,19 45,20 Q44,21 43,21 Q42,20 42,19 Z" />
        
        {/* Europe - more detailed with internal borders */}
        <path d="M45,24 Q47,22 49,20 Q51,19 53,18 Q55,18 57,19 Q59,20 61,22 Q62,24 62,26 Q61,28 60,30 Q58,31 56,32 Q54,32 52,31 Q50,30 48,28 Q46,26 45,24 Z" />
        
        {/* UK and Ireland - more detailed */}
        <path d="M42,22 Q43,21 44,20 Q45,20 46,21 Q47,22 47,23 Q46,24 45,25 Q44,25 43,24 Q42,23 42,22 Z" />
        <path d="M40,20 Q41,19 42,19 Q43,20 43,21 Q42,22 41,22 Q40,21 40,20 Z" />
        
        {/* Iberian Peninsula */}
        <path d="M40,26 Q41,25 42,25 Q43,26 44,27 Q44,28 44,29 Q43,30 42,30 Q41,29 40,28 Q40,27 40,26 Z" />
        
        {/* Italy */}
        <path d="M50,26 Q51,27 52,28 Q52,29 52,30 Q51,31 50,32 Q49,31 49,30 Q49,28 50,26 Z" />
        
        {/* Scandinavia - more detailed coastline */}
        <path d="M47,12 Q48,10 50,9 Q52,8 54,8 Q56,9 57,11 Q58,13 58,15 Q57,17 56,18 Q54,19 52,19 Q50,18 48,16 Q47,14 47,12 Z" />
        
        {/* Baltic Sea */}
        <path d="M51,21 Q52,20 53,20 Q54,21 54,22 Q53,23 52,23 Q51,22 51,21 Z" />
        
        {/* Black Sea */}
        <path d="M58,26 Q59,25 60,25 Q61,26 61,27 Q60,28 59,28 Q58,27 58,26 Z" />
        
        {/* Russia and Northern Asia - more detailed with internal regions */}
        <path d="M57,13 Q60,11 63,9 Q66,8 69,7 Q72,7 75,8 Q78,9 81,11 Q84,13 87,15 Q90,17 92,20 Q94,23 95,26 Q95,29 94,32 Q93,35 91,37 Q89,39 86,41 Q83,42 80,43 Q77,44 74,44 Q71,43 68,42 Q65,40 62,38 Q59,36 57,33 Q58,31 60,29 Q62,27 63,25 Q64,23 65,21 Q65,19 65,17 Q64,15 62,14 Q60,13 57,13 Z" />
        
        {/* Ural Mountains */}
        <path d="M70,13 Q69,15 68,18 Q67,21 67,24 Q68,27 69,30" stroke="#94a3b8" strokeWidth="0.4" fill="none" />
        
        {/* Siberia detail */}
        <path d="M78,15 Q81,14 84,15 Q87,17 90,20" stroke="#94a3b8" strokeWidth="0.2" fill="none" />
        
        {/* Middle East and Central Asia - more detailed with internal borders */}
        <path d="M57,30 Q59,29 61,29 Q63,30 65,32 Q67,34 68,36 Q69,38 69,40 Q68,42 67,44 Q65,45 63,46 Q61,46 59,45 Q57,44 55,42 Q53,40 52,38 Q51,36 52,34 Q54,32 57,30 Z" />
        
        {/* Arabian Peninsula */}
        <path d="M60,35 Q62,34 64,35 Q66,36 67,38 Q67,40 66,42 Q64,43 62,43 Q60,42 59,40 Q59,38 60,35 Z" />
        
        {/* Africa - more detailed with distinctive regions */}
        <path d="M44,34 Q46,32 48,31 Q50,30 53,31 Q55,32 57,34 Q59,36 60,39 Q61,42 61,45 Q62,48 61,51 Q60,54 58,57 Q56,60 53,62 Q50,64 47,65 Q44,65 41,64 Q38,62 36,60 Q34,57 33,54 Q32,51 32,48 Q33,45 34,42 Q36,39 39,36 Q42,34 44,34 Z" />
        
        {/* North Africa/Sahara */}
        <path d="M48,35 Q51,34 54,35 Q57,36 59,38" stroke="#94a3b8" strokeWidth="0.3" fill="none" />
        
        {/* Central Africa */}
        <path d="M48,45 Q51,44 54,45 Q57,46 59,48" stroke="#94a3b8" strokeWidth="0.3" fill="none" />
        
        {/* Southern Africa */}
        <path d="M48,55 Q51,54 54,55 Q56,57 57,60" stroke="#94a3b8" strokeWidth="0.3" fill="none" />
        
        {/* Madagascar - more detailed */}
        <path d="M60,52 Q61,51 62,51 Q63,52 64,53 Q64,55 64,57 Q63,59 62,60 Q61,60 60,59 Q59,58 59,56 Q59,54 60,52 Z" />
        
        {/* India subcontinent - more detailed with internal borders */}
        <path d="M68,32 Q70,31 72,31 Q74,32 76,34 Q78,36 79,39 Q79,42 78,45 Q77,47 75,49 Q73,50 71,50 Q69,49 67,48 Q65,46 64,44 Q63,42 64,39 Q65,36 68,32 Z" />
        
        {/* Himalayas */}
        <path d="M69,35 Q71,34 73,34 Q75,35 77,37" stroke="#94a3b8" strokeWidth="0.4" fill="none" />
        
        {/* Southeast Asia - more detailed mainland */}
        <path d="M76,38 Q78,37 80,38 Q82,39 83,41 Q84,43 84,45 Q83,47 82,49 Q80,50 78,50 Q76,49 75,47 Q74,45 74,43 Q75,40 76,38 Z" />
        
        {/* Indonesian Archipelago - more detailed islands */}
        <path d="M77,48 Q79,47 81,48 Q82,49 82,51 Q81,52 79,52 Q78,51 77,50 Q77,49 77,48 Z" />
        <path d="M82,49 Q83,48 84,48 Q85,49 85,50 Q84,51 83,51 Q82,50 82,49 Z" />
        <path d="M84,51 Q85,50 86,50 Q87,51 87,52 Q86,53 85,53 Q84,52 84,51 Z" />
        <path d="M86,53 Q87,52 88,52 Q89,53 89,54 Q88,55 87,55 Q86,54 86,53 Z" />
        <path d="M81,52 Q82,51 83,51 Q84,52 84,53 Q83,54 82,54 Q81,53 81,52 Z" />
        <path d="M79,54 Q80,53 81,53 Q82,54 82,55 Q81,56 80,56 Q79,55 79,54 Z" />
        
        {/* Philippines - more archipelago detail */}
        <path d="M84,38 Q85,37 86,37 Q87,38 87,39 Q86,40 85,40 Q84,39 84,38 Z" />
        <path d="M85,40 Q86,39 87,39 Q88,40 88,41 Q87,42 86,42 Q85,41 85,40 Z" />
        <path d="M84,42 Q85,41 86,41 Q87,42 87,43 Q86,44 85,44 Q84,43 84,42 Z" />
        <path d="M82,41 Q83,40 84,40 Q85,41 85,42 Q84,43 83,43 Q82,42 82,41 Z" />
        
        {/* Japan - more archipelago detail */}
        <path d="M86,25 Q87,24 88,24 Q89,25 89,26 Q88,27 87,27 Q86,26 86,25 Z" />
        <path d="M87,27 Q88,26 89,26 Q90,27 90,28 Q89,29 88,29 Q87,28 87,27 Z" />
        <path d="M88,29 Q89,28 90,28 Q91,29 91,30 Q90,31 89,31 Q88,30 88,29 Z" />
        <path d="M89,31 Q90,30 91,30 Q92,31 92,32 Q91,33 90,33 Q89,32 89,31 Z" />
        
        {/* Taiwan */}
        <path d="M83,37 Q84,36 85,36 Q86,37 86,38 Q85,39 84,39 Q83,38 83,37 Z" />
        
        {/* Australia - more detailed with distinctive shape */}
        <path d="M82,57 Q84,55 87,54 Q90,54 93,55 Q96,57 98,60 Q99,63 99,66 Q98,69 96,71 Q93,73 90,74 Q87,74 84,73 Q81,72 79,69 Q77,66 77,63 Q78,60 82,57 Z" />
        
        {/* Australian internal features */}
        <path d="M85,60 Q87,59 90,60 Q93,61 95,63" stroke="#94a3b8" strokeWidth="0.3" fill="none" />
        <path d="M85,66 Q87,65 90,66 Q92,67 94,69" stroke="#94a3b8" strokeWidth="0.3" fill="none" />
        
        {/* New Zealand - more detailed two islands */}
        <path d="M91,68 Q92,67 93,67 Q94,68 94,69 Q93,70 92,70 Q91,69 91,68 Z" />
        <path d="M94,70 Q95,69 96,69 Q97,70 97,71 Q96,72 95,72 Q94,71 94,70 Z" />
        
        {/* Antarctica - more detailed coastline */}
        <path d="M17,75 Q25,73 33,72 Q41,71 50,71 Q59,71 67,72 Q75,73 83,75 Q75,76 67,77 Q58,78 50,78 Q42,78 33,77 Q25,76 17,75 Z" />
      </g>
      
      {/* Major rivers */}
      <g stroke="#94a3b8" strokeWidth="0.2" fill="none" opacity="0.6">
        {/* Amazon */}
        <path d="M21,48 Q23,48 25,49 Q27,50 29,51" />
        
        {/* Nile */}
        <path d="M55,38 Q54,41 54,44 Q54,47 55,50" />
        
        {/* Mississippi */}
        <path d="M18,25 Q18,28 19,31 Q20,34 21,37" />
        
        {/* Yangtze */}
        <path d="M75,32 Q77,33 79,34 Q81,35 83,36" />
        
        {/* Ganges */}
        <path d="M70,39 Q72,39 74,40 Q76,41 78,42" />
        
        {/* Volga */}
        <path d="M60,22 Q59,24 58,26 Q57,28 56,30" />
      </g>
      
      {/* Country borders highlight */}
      <g stroke="#94a3b8" strokeWidth="0.4" fill="none" opacity="0.7">
        {/* North/South America border */}
        <path d="M20,42 Q21,41 23,41 Q25,42 27,43" />
        
        {/* European borders */}
        <path d="M45,24 Q47,24 49,24 Q51,25 53,25" />
        <path d="M48,28 Q50,28 52,28 Q54,29 56,29" />
        <path d="M51,21 Q53,21 55,22 Q57,23 59,24" />
        
        {/* Africa/Middle East */}
        <path d="M55,34 Q57,33 59,34 Q61,35 63,36" />
        
        {/* China/Russia border */}
        <path d="M70,26 Q72,25 74,25 Q76,26 78,27" />
        
        {/* India/China border */}
        <path d="M70,35 Q72,34 74,34 Q76,35 78,36" />
        
        {/* Southeast Asian borders */}
        <path d="M76,42 Q77,41 78,41 Q79,42 80,43" />
        
        {/* African internal borders */}
        <path d="M42,42 Q44,42 46,43 Q48,44 50,45" />
        <path d="M40,50 Q42,50 44,51 Q46,52 48,53" />
        
        {/* South American internal borders */}
        <path d="M20,50 Q22,50 24,51 Q26,52 28,53" />
        <path d="M22,58 Q24,58 26,59 Q28,60 30,61" />
      </g>
      
      {/* Subtle light gradient overlay */}
      <radialGradient id="mapGlow" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
        <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.05" />
        <stop offset="100%" stopColor="#f8fafc" stopOpacity="0" />
      </radialGradient>
      <rect x="0" y="0" width="100" height="80" fill="url(#mapGlow)" />
      
      {/* Subtle pulse effect in the center */}
      <circle cx="50" cy="40" r="30" fill="url(#mapGlow)" opacity="0.1">
        <animate 
          attributeName="r" 
          values="25;30;25" 
          dur="10s" 
          repeatCount="indefinite" 
        />
        <animate 
          attributeName="opacity" 
          values="0.05;0.1;0.05" 
          dur="10s" 
          repeatCount="indefinite" 
        />
      </circle>
    </svg>
  );
}