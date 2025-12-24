import {SpaceX} from "./api/spacex";
import * as d3 from "d3";
import * as Geo from './geo.json';

document.addEventListener("DOMContentLoaded", setup)

let projection;
let svg;

function setup(){
    const spaceX = new SpaceX();

    Promise.all([
        spaceX.launches(),
        spaceX.launchpads()
    ]).then(([launches, launchpads]) => {

        const listContainer = document.getElementById("listContainer");
        renderLaunches(launches, listContainer);

        drawMap(launchpads);
    });
}

function renderLaunches(launches, container){
    const list = document.createElement("ul");

    launches.forEach(launch => {
        const item = document.createElement("li");
        item.innerHTML = launch.name;

        // Добавляем id launchpad в атрибут data
        item.dataset.launchpadId = launch.launchpad;

        // Наведение мыши
        item.addEventListener("mouseenter", () => {
            // Подсветка элемента списка
            item.style.background = "#eef";
            item.style.color = "blue";

            // Подсветка точки на карте
            const point = document.getElementById("point-" + launch.launchpad);
            if(point){
                point.setAttribute("r", 6);
                point.style.fill = "yellow";
            }

            console.log(launch.name, launch.launchpad);
        });

        // Уход мыши
        item.addEventListener("mouseleave", () => {
            item.style.background = null;
            item.style.color = null;

            const point = document.getElementById("point-" + launch.launchpad);
            if(point){
                point.setAttribute("r", 4);
                point.style.fill = "blue";
            }
        });

        list.appendChild(item);
    });

    container.replaceChildren(list);
}


function drawMap(launchpads){
    const width = 640;
    const height = 480;
    const margin = {top: 20, right: 10, bottom: 40, left: 100};

    svg = d3.select('#map').append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform",
            "translate(" + margin.left + "," + margin.top + ")");

    projection = d3.geoMercator()
        .scale(70)
        .center([0,20])
        .translate([width / 2 - margin.left, height / 2]);

    svg.append("g")
        .selectAll("path")
        .data(Geo.features)
        .enter()
        .append("path")
        .attr("class", "topo")
        .attr("d", d3.geoPath().projection(projection))
        .attr("fill", "#cccccc")
        .style("opacity", .7);

    drawLaunchpadMarkers(launchpads);
}



function drawLaunchpadMarkers(launchpads){
    console.log(launchpads.length)
    launchpads.forEach(launchpad => {console.log('long = ' + launchpad.longitude + "lat = " + launchpad.latitude)})
    // преобразуем launchpads в GeoJSON array
    const points = launchpads.map(lp => ({
        type: "Feature",
        id: lp.id,
        properties: {
            name: lp.name
        },
        geometry: {
            type: "Point",
            coordinates: [lp.longitude, lp.latitude]
        }
    }));

    const geoPath = d3.geoPath().projection(projection);

    /*svg.selectAll(".launchpad")
        .data(points)
        .enter()
        .append("path")
        .attr("class", "launchpad")
        .attr("id", d => "point-" + d.id)
        .attr("d", geoPath)
        .attr("fill", "blue")
        .attr("stroke", "gray")
        .attr("stroke-width", 1)
        .style("opacity", 0.8)
        .attr("r", 100);*/

    const offset = 0.7;

    svg.selectAll(".launchpad")
        .data(points)
        .enter()
        .append("circle")
        .attr("class", "launchpad")
        .attr("id", d => "point-" + d.id)
        .attr("cx", (d, i) => projection([d.geometry.coordinates[0], d.geometry.coordinates[1]])[0] + i*offset)
        .attr("cy", (d, i) => projection([d.geometry.coordinates[0], d.geometry.coordinates[1]])[1] + i*offset)
        .attr("r", 4)
        .attr("fill", "blue")
        .attr("stroke", "black")
        .attr("stroke-width", 0.8)
        .style("opacity", 0.8);

}
