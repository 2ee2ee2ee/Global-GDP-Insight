import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { feature } from 'topojson-client';
import { Country, YearOption } from '../types';
import { MOCK_COUNTRIES, getCountryData, NUMERIC_TO_ISO } from '../constants';

interface WorldGlobeProps {
  year: YearOption;
  onCountrySelect: (country: Country) => void;
  selectedCountryId?: string;
  activeCountryId?: string | null; // Trigger for search zoom
}

const WorldGlobe: React.FC<WorldGlobeProps> = ({ year, onCountrySelect, selectedCountryId, activeCountryId }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState<[number, number, number]>([0, -30, 0]);
  const [scale, setScale] = useState<number>(250); 
  const [isInteracting, setIsInteracting] = useState(false);
  const [worldData, setWorldData] = useState<any>(null);
  
  const autoRotateTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Color Scale: Green (Low GDP) to Red (High GDP)
  const colorScale = d3.scaleLinear<string>()
    .domain([0, 500, 2000, 20000]) 
    .range(["#22c55e", "#84cc16", "#f97316", "#ef4444"]) 
    .clamp(true);

  useEffect(() => {
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then(response => response.json())
      .then(topology => {
        const countries = feature(topology, topology.objects.countries);
        setWorldData(countries);
      });
  }, []);

  useEffect(() => {
    if (containerRef.current) {
      const { clientWidth, clientHeight } = containerRef.current;
      setScale(Math.min(clientWidth, clientHeight) / 2.2);
    }
  }, []);

  const handleInteraction = () => {
    setIsInteracting(true);
    if (autoRotateTimer.current) clearTimeout(autoRotateTimer.current);
    
    // Only resume auto-rotate if NO country is selected
    if (!selectedCountryId) {
        autoRotateTimer.current = setTimeout(() => {
          setIsInteracting(false);
        }, 5000);
    }
  };

  // Programmatic Zoom (e.g., Search)
  useEffect(() => {
    if (activeCountryId && worldData && svgRef.current && containerRef.current) {
        // Find feature by ISO (reverse lookup needs us to scan features)
        const feature = worldData.features.find((f: any) => NUMERIC_TO_ISO[f.id] === activeCountryId);
        
        if (feature) {
             handleInteraction();
             const width = containerRef.current.clientWidth;
             const height = containerRef.current.clientHeight;
             const centroid = d3.geoCentroid(feature);
             const newRotate: [number, number, number] = [-centroid[0], -centroid[1], 0];
             
             // Animate
             const svg = d3.select(svgRef.current);
             const projection = d3.geoOrthographic().rotate(rotation).scale(scale).translate([width/2, height/2]);
             const path = d3.geoPath().projection(projection);
             
             const interpolateRotate = d3.interpolate(rotation, newRotate);
             const interpolateScale = d3.interpolate(scale, Math.min(width, height) / 1.5);

             d3.transition().duration(1500).tween("render", () => (t) => {
                 const r = interpolateRotate(t);
                 const s = interpolateScale(t);
                 projection.rotate(r).scale(s);
                 path.projection(projection);
                 svg.selectAll("path").attr("d", path as any);
                 if (t === 1) {
                     setRotation(r);
                     setScale(s);
                 }
             });
        }
    }
  }, [activeCountryId, worldData]);


  useEffect(() => {
    if (!svgRef.current || !containerRef.current || !worldData) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    const sensitivity = 75;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); 

    const projection = d3.geoOrthographic()
      .scale(scale)
      .center([0, 0])
      .translate([width / 2, height / 2])
      .rotate(rotation);

    const path = d3.geoPath().projection(projection);

    const defs = svg.append("defs");
    
    const atmosphereGradient = defs.append("radialGradient")
        .attr("id", "atmosphereGradient")
        .attr("cx", "50%").attr("cy", "50%").attr("r", "50%");
    atmosphereGradient.append("stop").attr("offset", "80%").attr("stop-color", "#000").attr("stop-opacity", 0);
    atmosphereGradient.append("stop").attr("offset", "100%").attr("stop-color", "#4facfe").attr("stop-opacity", 0.3);

    const glassGradient = defs.append("radialGradient")
        .attr("id", "glassGradient")
        .attr("cx", "30%").attr("cy", "30%").attr("r", "80%");
    glassGradient.append("stop").attr("offset", "0%").attr("stop-color", "rgba(255,255,255,0.15)");
    glassGradient.append("stop").attr("offset", "100%").attr("stop-color", "rgba(255,255,255,0.05)");

    const reflectionGradient = defs.append("linearGradient")
        .attr("id", "reflectionGradient")
        .attr("x1", "0%").attr("y1", "0%")
        .attr("x2", "100%").attr("y2", "100%");
    reflectionGradient.append("stop").attr("offset", "0%").attr("stop-color", "rgba(255,255,255,0.4)");
    reflectionGradient.append("stop").attr("offset", "50%").attr("stop-color", "rgba(255,255,255,0)");

    svg.append("circle")
      .attr("fill", "url(#glassGradient)")
      .attr("cx", width / 2)
      .attr("cy", height / 2)
      .attr("r", projection.scale())
      .attr("stroke", "rgba(255,255,255,0.1)")
      .attr("stroke-width", 1);

    const countryGroup = svg.append("g");
    
    countryGroup.selectAll("path")
      .data(worldData.features)
      .enter()
      .append("path")
      .attr("d", path as any)
      .attr("fill", (d: any) => {
         const iso = NUMERIC_TO_ISO[d.id];
         if (!iso) return "#1e293b"; // No data

         // We use getCountryData to ensure we have *something* for every ISO we know
         const data = getCountryData(iso);
         const historicalVal = data.history.find(h => h.year === year)?.value || data.gdpCurrent;
         return colorScale(historicalVal);
      })
      .attr("stroke", "rgba(255,255,255,0.15)")
      .attr("stroke-width", 0.5)
      .style("cursor", "pointer")
      .on("mouseover", function(event, d: any) {
         d3.select(this)
            .attr("fill", "#60a5fa")
            .attr("stroke", "#fff")
            .attr("stroke-width", 1);
      })
      .on("mouseout", function(event, d: any) {
         const iso = NUMERIC_TO_ISO[d.id];
         if (iso) {
             const data = getCountryData(iso);
             const historicalVal = data.history.find(h => h.year === year)?.value || data.gdpCurrent;
             d3.select(this).attr("fill", colorScale(historicalVal));
         } else {
             d3.select(this).attr("fill", "#1e293b");
         }
         d3.select(this).attr("stroke", "rgba(255,255,255,0.15)").attr("stroke-width", 0.5);
      })
      .on("click", (event, d: any) => {
         // Stop auto-rotation immediately
         setIsInteracting(true);
         if (autoRotateTimer.current) clearTimeout(autoRotateTimer.current);

         const iso = NUMERIC_TO_ISO[d.id];
         const centroid = d3.geoCentroid(d);
         const newRotate: [number, number, number] = [-centroid[0], -centroid[1], 0];
         
         const interpolateRotate = d3.interpolate(rotation, newRotate);
         const interpolateScale = d3.interpolate(scale, Math.min(width, height) / 1.5);

         d3.transition().duration(1200).tween("render", () => (t) => {
             const r = interpolateRotate(t);
             const s = interpolateScale(t);
             projection.rotate(r).scale(s);
             path.projection(projection);
             countryGroup.selectAll("path").attr("d", path as any);
             if (t === 1) {
                 setRotation(r);
                 setScale(s);
                 if (iso) {
                    const countryData = getCountryData(iso); 
                    onCountrySelect(countryData);
                 }
             }
         });
      });

    svg.append("ellipse")
        .attr("cx", width / 2 - scale * 0.4)
        .attr("cy", height / 2 - scale * 0.4)
        .attr("rx", scale * 0.6)
        .attr("ry", scale * 0.3)
        .attr("transform", `rotate(-45, ${width/2 - scale*0.4}, ${height/2 - scale*0.4})`)
        .attr("fill", "url(#reflectionGradient)")
        .style("pointer-events", "none");
    
    const drag = d3.drag<SVGSVGElement, unknown>()
      .subject(() => ({ x: rotation[0], y: rotation[1] }))
      .on("start", () => handleInteraction())
      .on("drag", (event) => {
        handleInteraction();
        const rotate = projection.rotate();
        const k = sensitivity / projection.scale();
        const nextRotation = [
            rotate[0] + event.dx * k,
            rotate[1] - event.dy * k,
            rotate[2]
        ] as [number, number, number];
        
        projection.rotate(nextRotation);
        setRotation(nextRotation);
        countryGroup.selectAll("path").attr("d", path as any);
      });

    svg.on("wheel", (event) => {
        event.preventDefault();
        handleInteraction();
        const direction = event.deltaY > 0 ? -1 : 1;
        const zoomStep = 20;
        const newScale = Math.max(150, Math.min(800, scale + direction * zoomStep));
        setScale(newScale);
        projection.scale(newScale);
        countryGroup.selectAll("path").attr("d", path as any);
    });

    svg.call(drag);

  }, [worldData, containerRef, rotation, scale, year, colorScale]);

  // Handle animation loop
  useEffect(() => {
    // If user is interacting OR a country is selected (user looking at details), stop rotation
    if (isInteracting || !svgRef.current || selectedCountryId) return;
    
    let frameId: number;
    const animate = () => {
      setRotation(prev => [prev[0] + 0.15, prev[1], prev[2]]);
      frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frameId);
  }, [isInteracting, selectedCountryId]);

  return (
    <div ref={containerRef} className="w-full h-full relative cursor-move">
      <svg ref={svgRef} className="w-full h-full" style={{ filter: 'drop-shadow(0 0 50px rgba(79, 172, 254, 0.2))' }} />
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-white/30 tracking-widest uppercase pointer-events-none">
        Scroll to Zoom • Drag to Rotate • Click to Inspect
      </div>
    </div>
  );
};

export default WorldGlobe;