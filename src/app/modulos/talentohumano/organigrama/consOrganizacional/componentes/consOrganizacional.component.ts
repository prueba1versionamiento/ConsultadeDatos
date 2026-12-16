import { filter } from 'rxjs';
import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { TreeNode } from 'primeng/api';
import { SelectItem } from 'primeng/api';
import { OrgChart } from 'd3-org-chart';
import * as d3 from 'd3';
import { jsPDF } from "jspdf";
import { AccionesCabeceraComponent } from '@cima/util/shared/componentes/accionesCabecera.component';
import { CargoOrganizacionalComponent } from '../../cargoOrganizacional/componentes/cargoOrganizacional.component';

@Component({
    selector: 'app-cons-organizacional',
    templateUrl: 'consOrganizacional.html',
    standalone: false
})
export class ConsOrganizacional extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('chartContainer')
    chartContainer: ElementRef;

    @ViewChild(AccionesCabeceraComponent, { static: true })
    public accionesCabecera: AccionesCabeceraComponent;

    @ViewChild(CargoOrganizacionalComponent, { static: false })
    public cargoOrg: CargoOrganizacionalComponent;

    public ltipoarea: SelectItem[];

    public chart = null;

    public ltamaniohoja: SelectItem[];

    public lorientacion: SelectItem[];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenArea', 'AREA', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.llamarnuevo = false;

        this.ltamaniohoja = [];
        this.ltamaniohoja.push({ label: 'Full', value: 1 });
        this.ltamaniohoja.push({ label: 'A4', value: 2 });

        this.lorientacion = [];
        this.lorientacion.push({ label: 'Portrait', value: 1 });
        this.lorientacion.push({ label: 'Landscape', value: 2 });


    }

    async ngAfterViewInit() {
        await this.cargoOrg.consultar();
        if (this.tran == 17) {
            await this.consultar();
        }
        this.mcampos.ctamaniohoja = 1;
        this.mcampos.corientacion = null;
    }

    crearNuevo() {
    }

    actualizar() {

    }

    eliminar() {

    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(reg: any) {
        super.selectRegistro(reg);
    }

    consultar() {
        const conMenu = this.crearDtoConsulta();
        this.addConsultaPorAlias(this.alias, conMenu);

        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.orden, t.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 5000;
        consulta.addSubquery('TgenTipoArea', 'nombre', 'ntipoarea', 'i.pk = t.ctipoarea');
        consulta.addSubquery('TgenTipoArea', 'colorbg', 'bgcolor', 'i.pk = t.ctipoarea');
        consulta.addSubquery('TgenTipoArea', 'colortxt', 'txtcolor', 'i.pk = t.ctipoarea');
        consulta.addSubquery('TgenArea', 'nombre', 'nareapadre', 'i.pk.carea = t.careapadre');
        this.addConsulta(consulta);

        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosigual.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod === 'OK') {
        }

        let lregistroscarea: any[] = this.lregistros.map(item => {
            item._expanded = true;
            item.id = item.pk.carea;
            item.parentId = item.careapadre;
            if (this.estaVacio(item.parentId)) {
                item.parentId = -1;
            }
            return item;
        });
        const l_idsAreas = new Set(lregistroscarea.map(node => node.id));

        let lregistroscargos: any[] = this.cargoOrg.lregistros.filter(obj => l_idsAreas.has(obj.pk.carea)).map(item => {
            item._expanded = true;
            item.id = Number(item.pk.ccargo + "0000" + item.pk.carea);
            item.parentId = this.estaVacio(item.ccargopadre) ? item.pk.carea : Number(item.ccargopadre + "0000" + item.pk.carea);
            if (this.estaVacio(item.parentId)) {
                item.parentId = -1;
            }
            return item;
        });
        const l_idsCargos = new Set(lregistroscargos.map(node => node.id));


        // remover sin padres
        let ldata = [];
        ldata.push({ id: -1, parentId: null, nombre: 'ASAMBLEA GENERAL DE REPRESENTANTES', mdatos: { ntipoarea: "" } });
        lregistroscarea.forEach(item => {
            if (l_idsAreas.has(item.parentId) || item.parentId == -1) {
                ldata.push(item);
            }
        });
        lregistroscargos.forEach(item => {
            if (item.parentId == -1 || (l_idsCargos.has(item.parentId) || l_idsAreas.has(item.parentId))) {
                ldata.push(item);
            }
        });

        let lresultado = this.filtroRecursivo(ldata.sort((a, b) => a.id - b.id));

        this.generarOrgChart(lresultado);
    }

    filtroRecursivo(ldata): any[] {
        const l_idsData = new Set(ldata.map(node => node.id)).add(null);
        return ldata.filter(item => l_idsData.has(item.parentId));
    }

    generarOrgChart(data) {
        data.forEach(item => { console.log(item.id, item.parentId, item.nombre) });

        this.chart = new OrgChart()
            .nodeHeight((d) => 85 + 25)
            .nodeWidth((d) => 220 + 2)
            .childrenMargin((d) => 50)
            .compactMarginBetween((d) => 35)
            .compactMarginPair((d) => 30)
            .neighbourMargin((a, b) => 20)
            .nodeUpdate(function () {
                d3.select(this).select('.node-rect').attr('stroke', 'none');
            })
            .onExpandOrCollapse(d => {
                this.chart.fit();
            })
            .onNodeClick(d => console.log(d.data.id + " node clicked"))
            .nodeContent(function (d, i, arr, state) {
                const imageDiffVert = 25 + 2;
                let bgColor = null;
                let txtcolor = null;
                if (d.data.id < 0) {
                    bgColor = '#e9e9e9';
                    txtcolor = '#08011E';
                } else {
                    bgColor = d.data?.mdatos.bgcolor;
                    txtcolor = d.data?.mdatos.txtcolor;
                }

                return `
                <div style='width:${d.width}px;height:${d.height}px;padding-top:${imageDiffVert - 2}px;padding-left:1px;padding-right:1px'">
                    <div style="font-family: 'Inter', sans-serif;  
                            margin-left:-1px;width:${d.width - 2}px;height:${d.height - imageDiffVert}px;
                            border-radius:10px;border: ${d.data._highlighted || d.data._upToTheRootHighlighted ? '5px solid #E27396' : '1px solid #E4E2E9'}; background-color: ${bgColor};">
                        
                        <div style="font-size:15px;color:${txtcolor};margin-top:10px;text-align: center;">  ${d.data?.nombre} </div>
                    </div>
                </div>
                        `;
            })
            .container('.chart-container')
            .data(data);
        this.inicializaChart();
        // setTimeout(() => {
        //     this.chart.setUpToTheRootHighlighted(careausuario).render().fit();
        // }, 0);

    }

    inicializaChart() {
        this.mcampos.ctamaniohoja = 1;
        this.mcampos.corientacion = null;
        this.chartContainer.nativeElement.style.width = null;
        this.chartContainer.nativeElement.style.height = null;

        const attrs = this.chart.getChartState();
        attrs.svgWidth = 595;
        attrs.svgHeight = 700;
        this.chart.render().fit();
    }

    grabar(): void {
    }

    cambiarTamanioHoja() {
        if (this.mcampos.ctamaniohoja == 2) {
            if (this.estaVacio(this.mcampos.corientacion)) {
                this.mcampos.corientacion = 1;
            }
            if (this.mcampos.corientacion == 2) {
                this.chartContainer.nativeElement.style.width = '842px';
                this.chartContainer.nativeElement.style.height = '595px';
                const attrs = this.chart.getChartState();
                attrs.svgWidth = 842;
                attrs.svgHeight = 595;
                this.chart.render().fit();
            } else {
                this.chartContainer.nativeElement.style.width = '595px';
                this.chartContainer.nativeElement.style.height = '842px';
                const attrs = this.chart.getChartState();
                attrs.svgWidth = 595;
                attrs.svgHeight = 842;
                this.chart.render().fit();
            }
        } else {
            this.inicializaChart();
        }
    }

    downloadPdf() {
        const attrs = this.chart.getChartState();
        const { svg: svgImg, root } = attrs;
        let svgNode = svgImg.node();
        // let svgString = svgNode.outerHTML;
        let svgString = new XMLSerializer().serializeToString(document.querySelector('.svg-chart-container'));
        svgString = '<?xml version="1.0" standalone="no"?>' + svgString;
        svgString = svgString.replaceAll('<svg class="svg-chart-container" width="968" height="844" font-family="Helvetica" cursor="move">', '<svg class="svg-chart-container" width="968" height="844" font-family="Helvetica" cursor="move" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">');
        svgString = svgString.replaceAll('\r', '');
        svgString = svgString.replaceAll('\n', '');
        svgString = svgString.replaceAll('"=""', '');
        svgString = svgString.replaceAll('<div class="node-foreign-object-div"', '<div xmlns="http://www.w3.org/1999/xhtml" class="node-foreign-object-div"');
        svgString = svgString.replaceAll('<div class="node-button-div"', '<div xmlns="http://www.w3.org/1999/xhtml" class="node-button-div"');

        let img = new Image();
        img.crossOrigin = 'Anonymous';
        img.setAttribute('crossorigin', 'anonymous');
        img.onload = () => {
            let quality = 3;
            let backgroundColor = "#ffffff";
            const canvas = document.createElement('canvas');
            const rect = svgNode.getBoundingClientRect();
            canvas.width = rect.width * quality;
            canvas.height = rect.height * quality;
            const context = canvas.getContext('2d');
            context.fillStyle = backgroundColor;
            context.fillRect(0, 0, rect.width * quality, rect.height * quality);
            context.drawImage(img, 0, 0, rect.width * quality, rect.height * quality);
            let png = canvas.toDataURL('image/png');

            let width = 595 / 3;
            let height = ((img.height / img.width) * 595) / 3;
            if (this.mcampos.ctamaniohoja == 2) {
                if (this.mcampos.corientacion == 2) {
                    width = ((img.width / img.height) * 595) / 3;
                    height = 595 / 3;
                }
            }

            let orientation: any = 'portrait';
            if (this.mcampos.corientacion == 2) {
                orientation = 'landscape';
            }

            let pdf = new jsPDF({ orientation: orientation });
            pdf.addImage(
                png,
                'png',
                5,
                5,
                width,
                height
            );
            pdf.save('chart.pdf');
        };
        img.src = this.buildSvgImageUrl(unescape(encodeURIComponent(svgString)));
    }

    buildSvgImageUrl(svg) {
        let b64 = window.btoa(svg);
        return "data:image/svg+xml;base64," + b64;
    }
}
