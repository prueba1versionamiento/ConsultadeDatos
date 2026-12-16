import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
import { BitacoraComponent } from '../componentes/_bitacora.component';
import { BitacoraErroresComponent } from '../componentes/_bitacoraErrores.component';

@Component({
    selector: 'app-reasignacion-masiva-abogado',
    templateUrl: 'reasignacionMasivaAbogado.html',
    standalone: true,
    imports: [SharedModule, FileUploadModule, BitacoraErroresComponent, BitacoraComponent],
})
export class ReasignacionMasivaAbogadoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public lmodulos: SelectItem[] = [{ label: '...', value: null }];
    public ltipoarchivo: SelectItem[] = [{ label: '...', value: null }];
    public ltipoarchivototal = [];
    public TIPO_ARCHIVO: string = "RMAB";

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'CARGAARCHIVOS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        // NO APLICA
    }

    actualizar() {
        // NO APLICA
    }

    eliminar() {
        // NO APLICA
    }

    cancelar() {
        // NO APLICA
    }

    public selectRegistro(registro: any) {
        // NO APLICA
    }

    consultar() {
        // NO APLICA
    }

    public postQuery(resp: any) {
        // NO APLICA
    }

    grabar(): void {
        if (this.estaVacio(this.rqMantenimiento.ctipoarchivo)) {
            this.mostrarMensajeError('TIPO DE ARCHIVO REQUERIDO');
            return;
        }
        if (this.estaVacio(this.rqMantenimiento.archivobytes)) {
            this.mostrarMensajeError('ARCHIVO REQUERIDO');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento

        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
        super.grabar({ multiplecommit: false });
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            super.mostrarMensajeSuccess(resp.msgusu);
        }

    }

    validaGrabar() {
        return super.validaGrabar();
    }

    onSelectArchivo(event: any) {
        const file = event.files[0];
        this.rqMantenimiento.nombrearchivo = file.name;
        this.nombreArchivoGeneral = file.name;
        this.rqMantenimiento.extension = file.name.substr(file.name.lastIndexOf('.') + 1);

        const fReader = new FileReader();
        fReader.addEventListener('loadend', this.actualizaArchivo);
        fReader.readAsDataURL(file);
    }

    actualizaArchivo = (event) => {
        this.rqMantenimiento.archivobytes = event.srcElement.result.split('base64,')[1];
    }

    onCancelArchivo(event) {
        this.rqMantenimiento.nombrearchivo = null;
        this.rqMantenimiento.extension = null;
        this.rqMantenimiento.archivobytes = null;
        this.nombreArchivoGeneral = null;
    }

    cambiaModulo() {
        this.ltipoarchivo = [];

        for (const item of this.ltipoarchivototal) {
            if (item.pk.cmodulo == this.rqMantenimiento.cmoduloarchivo && item.activo) {
                this.ltipoarchivo.push({ label: item.nombre, value: item.pk.ctipoarchivo });
            }
        }
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultamod = super.crearConsulta('TgenModulo', 'Y', 't.nombre', { pk: 7 }, {});
        consultamod.cantidad = 200;
        this.addConsultaCatalogos('MODULOS', consultamod, this.lmodulos, this.llenaListaCatalogo, 'pk');

        const consTipoArchivo = super.crearConsulta('TgenCargaArchivo', 'Y', 't.nombre', { pk_ctipoarchivo: "RMAB" }, {});
        consTipoArchivo.cantidad = 30;
        this.addConsultaCatalogos('TIPOARCHIVO', consTipoArchivo, null, null, null);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        this.ltipoarchivototal = resp.TIPOARCHIVO;
        this.rqMantenimiento.cmoduloarchivo = this.lmodulos[1].value;
        this.cambiaModulo();
    }

}
