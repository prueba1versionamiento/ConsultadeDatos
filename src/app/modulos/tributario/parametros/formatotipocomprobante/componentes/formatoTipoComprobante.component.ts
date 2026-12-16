import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { Archivo, BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { FileUpload, FileUploadModule } from 'primeng/fileupload';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-formato-comprobante',
    templateUrl: 'formatoTipoComprobante.html',
    standalone: true,
    imports: [SharedModule, FileUploadModule, FormsModule]
})
export class FormatoTipoComprobanteComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('fileuploadXsl', { static: false })
    private fileuploadXsl: FileUpload;

    @ViewChild('fileuploadFondo', { static: false })
    private fileuploadFondo: FileUpload;

    public ltipocomprobante: SelectItem[] = [{ label: '...', value: null }];

    public archivoXsl: Archivo;

    public archivoFondo: Archivo;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtrbTipoCompVersion', 'TTRBTIPOCOMPVERSION', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
        this.inicializarArchivos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        if (this.estaVacio(this.mfiltrosigual.pk_ctipocomprobante)) {
            this.mostrarMensajeError('TIPO DE COMPROBANTE REQUERIDO');
            return;
        }
        super.crearNuevo();
        this.registro.pk.ctipocomprobante = this.mfiltrosigual.pk_ctipocomprobante;
    }

    actualizar() {
        super.actualizar();
        this.grabar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
        this.consultarImagenes();
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        this.inicializarArchivos();
    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = [];

        this.rqMantenimiento.ctipocomprobante = this.registro.pk.ctipocomprobante;
        this.rqMantenimiento.version = this.registro.pk.version;

        this.marchivosng['carchivoXsl'] = this.archivoXsl;
        this.marchivosng['carchivoFondo'] = this.archivoFondo;

        super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
        super.grabar();
    }

    validaGrabar() {
        return super.validaGrabar();
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod == 'OK') {
            this.inicializarArchivos();
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaTipoComprobante = super.crearConsulta('TtrbTipoComprobante', 'Y', 't.nombre', null, null, { eselectronico: true });
        consultaTipoComprobante.cantidad = 20;
        this.addConsultaCatalogos('TIPOCOMPROBANTE', consultaTipoComprobante, this.ltipocomprobante, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    inicializarArchivos() {
        this.archivoXsl = this.crearNuevoArchivo();
        this.archivoXsl.codigo = this.registro.carchivoxsl;

        this.archivoFondo = this.crearNuevoArchivo();
        this.archivoFondo.codigo = this.registro.carchivofondo;
    }

    onSelectArchivoXsl(event) {
        const file = event.files[0];
        this.archivoXsl.nombre = file.name;
        this.archivoXsl.extension = file.name.substr(file.name.lastIndexOf('.') + 1);
        this.archivoXsl.tamanio = file.size / 1024; // bytes/1024

        this.registro.nombrexsl = this.archivoXsl.nombre;

        const fReader = new FileReader();
        fReader.addEventListener('loadend', this.actualizaArchivoXsl);
        fReader.readAsDataURL(file);
    }

    actualizaArchivoXsl = (event) => {
        this.archivoXsl.archivobytes = event.srcElement.result.split('base64,')[1];
        this.fileuploadXsl.clear();
    }


    onSelectArchivoFondo(event) {
        const file = event.files[0];
        this.archivoFondo.nombre = file.name;
        this.archivoFondo.extension = file.name.substr(file.name.lastIndexOf('.') + 1);
        this.archivoFondo.tamanio = file.size / 1024; // bytes/1024

        const fReader = new FileReader();
        fReader.addEventListener('loadend', this.actualizaArchivoFondo);
        fReader.readAsDataURL(file);
    }

    actualizaArchivoFondo = (event) => {
        this.archivoFondo.archivobytes = event.srcElement.result.split('base64,')[1];
        this.fileuploadFondo.clear();
        this.marchivosngstr['carchivoFondo'] = this.archivoFondo.archivobytes;
    }


    consultarImagenes() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'ARCHIVO-BASE';
        // const wrongMap = new Map()
        let marchivos = {}
        marchivos['carchivoFondo'] = this.registro.carchivofondo;
        marchivos['carchivoXsl'] = this.registro.carchivoxsl;

        rqConsulta.carchivos = marchivos;
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.marchivosngstr = resp.imagenes;
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });


        // this.encerarConsultaImagenes();
        // this.addConsultaImagen('carchivoFondo', this.registro.carchivofondo);
        // this.ejecutarConsultaImagenes();
    }




}
