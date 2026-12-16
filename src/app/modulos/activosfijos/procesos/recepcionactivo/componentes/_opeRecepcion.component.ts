import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { SharedModule } from '@cima/util/shared/shared.module';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-ope-recepcion',
    templateUrl: '_opeRecepcion.html',
    standalone: true,
    imports: [SharedModule, JasperModule, DocsTransaccionModule]
})
export class OpeRecepcionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('jactarecepcion', { static: false })
    public jactarecepcion: JasperComponent;

    @ViewChild('documentoanexo', { static: true })
    public docsportransaccionAnexo: DocsTransaccionComponent;

    @Input() esRecepcionUsuario: boolean = false;

    public visible: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TacfOperacionRecepcion', 'RECEPCION', true, false);
        this.componentedocs = this.docsportransaccionAnexo;
    }

    ngOnInit() {
        this.componentehijo = this;
        this.componentedocs = this.docsportransaccionAnexo;
        this.componentedocs.cmodulodocs = this.mod;
        this.componentedocs.ctransacciondocs = 48;
        super.init();
    }

    ngAfterViewInit() {
        this.componentedocs.consultarDocumentos();
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.cpersonarecibe = this.appService.dtoServicios.mradicacion['cp'];
        this.registro.mdatos.npersonarecibe = this.appService.dtoServicios.mradicacion['np'];
        this.registro.frecibe = this.fechaToInteger(new Date());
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
        const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        this.actualizar();
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    descargarReporteActaRecepcion(): void {
        this.jactarecepcion.nombreReporteJasper = '13/recepcionactivo.jasper';
        this.jactarecepcion.nombreArchivo = 'ACTA_RECEPCION-' + this.registro.pk;

        // Agregar parametros
        this.jactarecepcion.parametros.crecepcion = this.registro.pk;
        this.jactarecepcion.generaReporteCore();
    }

    public buscarDoc(crecepcion) {
        this.componentedocs.valoridrelacionado = crecepcion;
        this.componentedocs.cmodulodocs = this.mod;
        this.componentedocs.ctransacciondocs = 48;
        this.componentedocs.componenteprincipal.docup = false;
        this.componentedocs.componenteprincipal.docview = true;
        this.componentedocs.mostrarSubir = false;
        this.componentedocs.esRequerido = false;
        this.componentedocs.consultarDocumentos();
        this.visible = true;
    }

    public enviarDocumentoAceptacion(crecepcion = null) {
        const metadataMantenimiento: any = new Object();
        metadataMantenimiento['CODMODULOORIGEN'] = this.mod;
        metadataMantenimiento['CODTRANSACCIONORIGEN'] = this.tran;
        metadataMantenimiento['cmodulo'] = this.mod;
        metadataMantenimiento['ctransaccion'] = 48;
        metadataMantenimiento.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
        metadataMantenimiento.crecepcion = crecepcion;
        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        metadataMantenimiento.rutas = this.inicializarRutas();
        this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                if (resp.cod != 'OK') {
                    this.mostrarMensajeError(resp.mensaje);
                    return;
                }
                this.buscarDoc(crecepcion)
            }
        )
    }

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
