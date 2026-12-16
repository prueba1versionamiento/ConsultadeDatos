import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { DocsCargaTransaccionComponent } from '@cima/modulos/documentos/util/docscargatransaccion/componentes/docsCargaTransaccion.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
import { DocsCargaTransaccionModule } from '@cima/modulos/documentos/util/docscargatransaccion/docsCargaTransaccion.module';

@Component({
    selector: 'app-carga-permiso',
    templateUrl: 'cargaDocumentoPermiso.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, FileUploadModule, DocsCargaTransaccionModule],
})
export class CargaDocumentoPermisoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(DocsCargaTransaccionComponent, { static: true })
    docsportransaccion: DocsCargaTransaccionComponent;

    public cSecuenciaParamDoc: Number;
    public tieneArchivoCargado: boolean = false;
    public tieneArchivoCargadoPendiente: boolean = false;
    public cdetallespermisoparam: String;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TthuSolVacaciones', 'SOLICITUDVACACIONES', true);
        this.componentehijo = this;
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
        this.componentedocs = this.docsportransaccion;
        this.consultarCatalogos();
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
        const consulta = super.crearConsulta(this.entityBean, 'Y', '', null, this.mfiltrosesp);
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestado', 'i.pk.ccatalogo = t.cestadoccatalogo and i.pk.cdetalle=t.cestadocdetalle');
        consulta.cantidad = 1;

        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosesp = {
            't.cestadocdetalle in ': `(${this.cdetallespermisoparam})`,
            't.cpersona =': this.mfiltros.cpersona,
        };
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        if (resp.SOLICITUDVACACIONES !== undefined && resp.SOLICITUDVACACIONES !== null) {
            this.mcampos.csolicitud = resp.SOLICITUDVACACIONES[0].pk;
            this.mcampos.nestado = resp.SOLICITUDVACACIONES[0].mdatos.nestado;
            this.mcampos.estado = resp.SOLICITUDVACACIONES[0].cestadocdetalle;
            this.mcampos.cusuarioing = resp.SOLICITUDVACACIONES[0].cusuarioing;
            this.mcampos.fingreso = this.fechaToString(new Date(Number(resp.SOLICITUDVACACIONES[0].fingreso)));

            this.definirParametrosConsultaDocumentos();
            this.validarDocumentosPermiso();
        }

        if (resp.POSEEDOCPERMISO !== undefined) {
            if (resp.POSEEDOCPERMISO) {
                this.mcampos = [];
                return this.mostrarMensajeError('FUNCIONARIO NO POSEE DOCUMENTOS PENDIENTES A CARGAR');
            }

            if (this.mcampos.cusuarioing !== this.appService.dtoServicios.mradicacion['cu']) {
                return this.mostrarMensajeError
                    (`PARA LA CARGA DE ARCHIVO SE REQUIERE QUE EL USUARIO SEA EL MISMO QUE INGRESO LA SOLICITUD [USUARIO: ${this.mcampos.cusuarioing}]`);
            }
            this.componentedocs.consultarDocumentos();
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltroparametros = {};
        mfiltroparametros['pk.codigo'] = 'VALIDA-CARGA-PERMISO-TTHH';
        const consultaParamCarga = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltroparametros, null);
        this.addConsultaCatalogos('PARAMETROSCARGA', consultaParamCarga, null, null);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        if (resp.PARAMETROSCARGA) {
            this.cdetallespermisoparam = resp.PARAMETROSCARGA.texto
                .split(',')
                .map(item => `'${item}'`)
                .join(',');
        }
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        super.grabar();
    }

    public postCommit(resp: any) {
    }

    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    fijarLovPersonaSelec(reg: any): void {
        if (!this.estaVacio(reg.registro)) {
            this.mfiltros.cpersona = reg.registro.cpersona;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            if (!reg.registro.escontratoactivofunc) {
                this.mostrarMensajeError('LA PERSONA INGRESADA NO ES FUNCIONARIO DE LA INSTITUCIÓN');
                return;
            }
            this.consultar();
        }
    }

    definirParametrosConsultaDocumentos() {
        this.componentedocs.cmodulodocs = 14;
        this.componentedocs.valoridrelacionado = this.mcampos.csolicitud + '';
        if (this.mcampos.estado == "INGM") {  //MEDICINA OCUPACIONAL
            this.cSecuenciaParamDoc = 161;
            this.componentedocs.ctransacciondocs = 145;
        };
        if (this.mcampos.estado == "INGCD") { //GESTION SOCIAL
            this.cSecuenciaParamDoc = 162;
            this.componentedocs.ctransacciondocs = 146;
        };
    }

    validarDocumentosPermiso() {
        this.rqConsulta.csecuenciaparam = this.cSecuenciaParamDoc;
        this.rqConsulta.idrelacionado = this.mcampos.csolicitud + '';
        this.rqConsulta.CODIGOCONSULTA = 'POSEEDOCUMENTOSOLICITUDPERMISO';
        super.consultar();
    }

    rutaDocumentoPermiso() {
    }
}
