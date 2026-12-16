import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { FileUpload } from 'primeng/fileupload';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
@Component({
    selector: 'app-reporte-definicion',
    templateUrl: 'reporteDefinicion.html',
    standalone: true,
    imports: [SharedModule, FileUploadModule],
})
export class ReporteDefinicionComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('fileupload', { static: false })
    private fileupload: FileUpload;

    public lmodulos: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenReporte', 'REPORTE', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }


    crearNuevo() {
        if (this.estaVacio(this.mfiltros.cmodulo)) {
            this.mostrarMensajeError('MÓDULO REQUERIDO');
            return;
        }
        super.crearNuevo();
        this.registro.cmodulo = this.mfiltros.cmodulo;
        this.registro.essubreporte = false;
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
        this.fileupload.clear();
    }

    public ejecutarCons(event) {
        this.consultar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
        consulta.cantidad = 50;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    cambiarModulo(event: any): any {
        if (this.mfiltros.cmodulo === undefined || this.mfiltros.cmodulo === null) {
            return;
        }
        this.consultar();
    }

    consultarCatalogos(): any {
        const consultamod = super.crearConsulta('TgenModulo', 'Y', 't.nombre', {}, {});
        consultamod.cantidad = 200;
        this.addConsultaCatalogos('MODULOS', consultamod, this.lmodulos, this.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    onSelectArchivoJasper(event) {
        const file = event.files[0];
        this.nombreArchivoGeneral = file.name;
        const fReader = new FileReader();
        fReader.addEventListener('loadend', this.actualizaArchivoJasper);
        fReader.readAsDataURL(file);
    }

    actualizaArchivoJasper = (event) => {
        this.registro.contenido = event.srcElement.result.split('base64,')[1];
    }
}
