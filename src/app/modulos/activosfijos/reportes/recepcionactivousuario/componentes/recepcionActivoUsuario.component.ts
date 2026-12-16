import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { Archivo, BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { CamaraComponent } from '../../../../../util/componentes/camara/componentes/camara.component';
import { DocsCargaTransaccionComponent } from '@cima/modulos/documentos/util/docscargatransaccion/componentes/docsCargaTransaccion.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
import { CamaraModule } from '@cima/util/componentes/camara/camara.module';
import { DocsCargaTransaccionModule } from '@cima/modulos/documentos/util/docscargatransaccion/docsCargaTransaccion.module';
import { LovEmpleadoComponent } from '@cima/modulos/talentohumano/lov/empleado/componentes/lov.empleado.component';

@Component({
    selector: 'app-recepcion-activo-usuario',
    templateUrl: 'recepcionActivoUsuario.html',
    standalone: true,
    imports: [SharedModule, FileUploadModule, CamaraModule, DocsCargaTransaccionModule, LovEmpleadoComponent]
})
export class RecepcionActivoUsuarioComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('asignado', { static: false })
    private lovPerAsignada: LovEmpleadoComponent;

    @ViewChild(CamaraComponent, { static: true })
    public camaraComponent: CamaraComponent;

    @ViewChild(DocsCargaTransaccionComponent, { static: true })
    docsportransaccion: DocsCargaTransaccionComponent;

    public archivoFirma: Archivo;

    public archivoFoto: Archivo;

    public mostrarDialogoFotoPerfil = false;

    public mostrarDialogoUsuarios = true;

    public mostrarDialogoDocumentos = false;


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TacfOperacionRecepcion', 'OPERACIONRECEPCION', true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        this.componentedocs = this.docsportransaccion;
        this.componentedocs.cmodulodocs = 13;
        this.componentedocs.ctransacciondocs = 48;
        this.rqMantenimiento.mdatos.rutas = this.inicializarRutas();
        this.mostrarDialogoUsuarios = !(this.mod === 13 && this.tran === 49);
        if (!this.mostrarDialogoUsuarios) {
            this.mfiltros.cpersonarecibe = this.appService.dtoServicios.mradicacion['cp'];
            this.rqMantenimiento.cpersona = this.appService.dtoServicios.mradicacion['cp'];
            this.consultar();
        }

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
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltros.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.mfiltrosesp['t.pk'] = 'in (select i.idrelacionado from TdocTipoRegistro i where i.idrelacionado = str(t.pk))';
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    public consultarDocumentosRegistro(reg: any) {
        this.componentedocs.valoridrelacionado = reg.pk;
        this.componentedocs.generarReporte = true;
        this.componentedocs.consultarDocumentos();
        this.mostrarDialogoDocumentos = true;
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        super.grabar();
    }

    public postCommit(resp: any) {
        // super.postCommitEntityBean(resp);
    }

    mostrarLovPersonaAsiganda(): void {
        this.lovPerAsignada.showDialog();
    }

    fijarLovPersonaAsiganda(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.nasignado = reg.registro.nombre;
            this.mfiltros.cpersonarecibe = reg.registro.cpersona;
            this.rqMantenimiento.cpersona = reg.registro.cpersona;
            this.rqMantenimiento.mdatos.rutas = this.inicializarRutas();
            this.consultar();
        }
    }




    //Agregamos las rutas para los documentos
    inicializarRutas() {
        return {
            anio: String(this.anioactual),
            mes: String(this.mesactual),
            dia: String(this.diaactual),
            usuario: String(this.appService.dtoServicios.mradicacion.cusuario),
            sucursal: String(this.appService.dtoServicios.mradicacion.csucursal)
        };
    }

}
