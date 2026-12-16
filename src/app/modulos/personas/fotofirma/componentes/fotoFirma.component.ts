import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { Archivo, BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { CamaraComponent } from '../../../../util/componentes/camara/componentes/camara.component';
import { DocsCargaTransaccionComponent } from '@cima/modulos/documentos/util/docscargatransaccion/componentes/docsCargaTransaccion.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
import { CamaraModule } from '@cima/util/componentes/camara/camara.module';
import { DocsCargaTransaccionModule } from '@cima/modulos/documentos/util/docscargatransaccion/docsCargaTransaccion.module';

@Component({
    selector: 'app-foto-firma',
    templateUrl: 'fotoFirma.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, FileUploadModule, CamaraModule, DocsCargaTransaccionModule]
})
export class FotoFirmaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(CamaraComponent, { static: true })
    public camaraComponent: CamaraComponent;

    @ViewChild(DocsCargaTransaccionComponent, { static: true })
    docsportransaccion: DocsCargaTransaccionComponent;

    public archivoFirma: Archivo;

    public archivoFoto: Archivo;

    public mostrarDialogoFotoPerfil = false;


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TperPersonaDetalle', 'PERSONADETALLE', true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.componentedocs = this.docsportransaccion;
        this.componentedocs.cmodulodocs = 3;
        this.componentedocs.ctransacciondocs = 30;
        // this.componentedocs.componenteprincipal = this.componentehijo;
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.inicializarArchivos();
        // this.consultarImagenes();

        this.componentedocs.valoridrelacionado = this.registro.pk.cpersona;
        this.componentedocs.consultarDocumentos();
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        this.marchivosng['carchivofirma'] = this.archivoFirma;
        this.marchivosng['carchivofoto'] = this.archivoFoto;
        super.grabar();
    }

    public postCommit(resp: any) {
        // super.postCommitEntityBean(resp);
    }

    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.pk_cpersona = reg.registro.cpersona;
            // this.registro.nombre = reg.registro.nombre;
            this.rqMantenimiento.cpersona = reg.registro.cpersona;
            this.rqMantenimiento.mdatos.rutas = this.inicializarRutas(reg.registro.cpersona);
            this.consultar();
        }
    }

    inicializarArchivos() {
        this.archivoFirma = this.crearNuevoArchivo();
        this.archivoFirma.codigo = this.registro.carchivofirma;
        this.archivoFirma.tamaniomin = 5;
        this.archivoFirma.anchomin = 600;

        this.archivoFoto = this.crearNuevoArchivo();
        this.archivoFoto.codigo = this.registro.carchivofoto;
        this.archivoFoto.tamaniomin = 40;
        this.archivoFoto.anchomin = 400;
    }
    consultarImagenes() {
        this.encerarConsultaImagenes();
        this.addConsultaImagen('carchivofirma', this.archivoFirma.codigo);
        this.addConsultaImagen('carchivofoto', this.archivoFoto.codigo);
        this.ejecutarConsultaImagenes();
    }

    onSelectArchivoFirma(event) {
        const file = event.files[0];
        this.archivoFirma.nombre = file.name;
        this.archivoFirma.extension = file.name.substr(file.name.lastIndexOf('.') + 1);
        this.archivoFirma.tamanio = file.size / 1024; // bytes/1024

        const fReader = new FileReader();
        fReader.addEventListener('loadend', this.actualizaArchivoFirma);
        fReader.readAsDataURL(file);
    }
    actualizaArchivoFirma = (event) => {
        this.archivoFirma.archivobytes = event.srcElement.result.split('base64,')[1];
        this.actualizaArchivoNg('carchivofirma', this.archivoFirma.archivobytes);
    }

    onSelectArchivoFoto(event) {
        const file = event.files[0];
        this.archivoFoto.nombre = file.name;
        this.archivoFoto.extension = file.name.substr(file.name.lastIndexOf('.') + 1);
        this.archivoFoto.tamanio = file.size / 1024; // bytes/1024

        const fReader = new FileReader();
        fReader.addEventListener('loadend', this.actualizaArchivoFoto);
        fReader.readAsDataURL(file);
    }
    actualizaArchivoFoto = (event) => {
        this.archivoFoto.archivobytes = event.srcElement.result.split('base64,')[1];
        this.actualizaArchivoNg('carchivofoto', this.archivoFoto.archivobytes);
    }

    public mostrarCamaraFotoPerfil() {
        this.mostrarDialogoFotoPerfil = true;
        this.camaraComponent.playVideo();
    }

    public cancelarCamara() {
        this.camaraComponent.stopVideo();
        this.mostrarDialogoFotoPerfil = false;
    }

    public obtenerCamaraFotoPerfil() {
        this.archivoFoto.archivobytes = this.camaraComponent.obtenerImagenBase64();
        this.actualizaArchivoNg('carchivofoto', this.archivoFoto.archivobytes);
        this.camaraComponent.stopVideo();
        this.mostrarDialogoFotoPerfil = false;
    }

    //Agregamos las rutas para los documentos
    inicializarRutas(cpersona: number) {
        return {
            anio: String(this.anioactual),
            mes: String(this.mesactual),
            dia: String(this.diaactual),
            sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
            identificacion: String(this.registro.identificacion),
            cpersona: String(cpersona),
        };
    }

    inicializarRutasPrueba() {
        return {
            anio: String(this.anioactual),
            mes: String(this.mesactual),
            dia: String(this.diaactual),
            sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
            identificacion: String(this.registro.identificacion),
            cpersona: String(this.rqMantenimiento.cpersona)
        };
    }

}
