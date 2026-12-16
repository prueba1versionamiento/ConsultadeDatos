import { DatosGeneralesComponent } from './../submodulos/datosgenerales/_datosGenerales.component';
import { SolicitudComponent } from './../submodulos/datosgenerales/_solicitud.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { TarjetaAdicionalComponent } from '../submodulos/tarjetaadicionales/_tarjetadicionales.component';
import { environment } from 'src/environments/environment';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { TramiteDatosComponent } from '@cima/modulos/bpm/util/tramitedatos/componentes/tramiteDatos.component';
import { SharedModule } from '../../../../../util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-cabecera',
    templateUrl: 'cabecera.html',
    standalone: true,
    imports: [SharedModule, TramiteDatosComponent, JasperModule, TarjetaAdicionalComponent, SolicitudComponent, DatosGeneralesComponent],
})
export class CabeceraComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(DatosGeneralesComponent, { static: true })
    datosGeneralesComponent: DatosGeneralesComponent;

    @ViewChild(SolicitudComponent, { static: true })
    solicitudComponent: SolicitudComponent;

    @ViewChild(TarjetaAdicionalComponent, { static: true })
    tarjetaAdicionalComponent: TarjetaAdicionalComponent;

    @ViewChild(TramiteDatosComponent, { static: true })
    tramiteDatosComponent: TramiteDatosComponent;

    @ViewChild('solicitudtarjeta', { static: false })
    public jaspersolicitudtarjeta: JasperComponent;

    private csolicitud = 0;

    public lmotivonegacion: SelectItem[] = [{ label: '...', value: null }];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: any = [];
    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public mostrarMotivosNegacion = false;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
        super(router, appService, 'ABSTRACT', 'CREARSOLICITUDTARJETA', false);
    }

    ngOnInit() {
        // this.componentebpm = this.bpmDatosComponent;
        // this.componentebpm.componenteprincipal = this.solicitudComponent;
        // this.componentebpm.esdocsporproducto = true;
        // this.rqMantenimiento.BPMALIASREGISTRO = this.solicitudComponent.alias;

        this.componentehijo = this;
        super.init(this.formFiltros, this.route);
    }

    ngAfterViewInit() {
        this.tramiteDatosComponent.initTramite(this.route, this.componentehijo, this.solicitudComponent);
        this.componentehijo.componenteprincipal = this.tramiteDatosComponent;
        this.consultarCatalogos();
        this.solicitudComponent.consultarCatalogos();
        this.mcampos.csolicitud = 0;
    }

    selectRegistro(registro: any) {
        // No existe para el padre
    }

    crearNuevo() {
        // No existe para el padre
    }

    actualizar() {
        // No existe para el padre
    }

    eliminar() {
        // No existe para el padre
    }

    cancelar() {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.lconsulta = [];
        this.fijarFiltrosConsulta();
        // Consulta datos.
        const consultaSoli = this.solicitudComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.solicitudComponent.alias, consultaSoli);

        const consultaSoliAdicional = this.tarjetaAdicionalComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.tarjetaAdicionalComponent.alias, consultaSoliAdicional);
    }

    private fijarFiltrosConsulta() {
        this.csolicitud = this.mfiltros.pk;
        this.mcampos.csolicitud = this.mfiltros.pk;
        this.solicitudComponent.mfiltros.pk = this.csolicitud;
        this.solicitudComponent.fijarFiltrosConsulta();

        this.tarjetaAdicionalComponent.mfiltros.pk_csolicitud = this.csolicitud;
        this.tarjetaAdicionalComponent.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.solicitudComponent.validaFiltrosRequeridos()
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.solicitudComponent.postQuery(resp);
        this.tarjetaAdicionalComponent.postQuery(resp);

        if (!this.estaVacio(resp.TTCRSOLICITUD)) {
            this.mcampos.cpersona = resp.TTCRSOLICITUD.cpersona;
            this.mcampos.identificacion = resp.TTCRSOLICITUD.mdatos.identificacion;
            this.mcampos.npersona = resp.TTCRSOLICITUD.mdatos.npersona;
            this.tarjetaAdicionalComponent.mcampos.csolicitud = resp.TTCRSOLICITUD.pk;
            this.mcampos.csolicitud = resp.TTCRSOLICITUD.pk;
        }

        if (this.csolicitud !== 0) {
            this.editable = false;
        }
        this.solicitudComponent.mfiltros.cpersona = this.mcampos.cpersona;
        this.datosGeneralesComponent.mfiltros.cpersona = this.mcampos.cpersona;
        // Llenar datos de producto para los documentos y consultar documentos
        this.tramiteDatosComponent.initDocumentosRequisitos(this.solicitudComponent);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;

        this.solicitudComponent.registro.actualizar = true;
        this.solicitudComponent.selectRegistro(this.solicitudComponent.registro);
        this.solicitudComponent.actualizar();
        if (!this.validaGrabar()) {
            return;
        }

        super.addMantenimientoPorAlias(this.solicitudComponent.alias, this.solicitudComponent.getMantenimiento(1));


        for (let i = 0; i < this.tarjetaAdicionalComponent.lregistros.length; i++) {
            let reg = this.tarjetaAdicionalComponent.lregistros[i];
            if (reg.esnuevo == false) {
                reg.actualizar = true;
            }
            this.tarjetaAdicionalComponent.selectRegistro(reg);
            this.tarjetaAdicionalComponent.actualizar();
        }
        super.addMantenimientoPorAlias(this.tarjetaAdicionalComponent.alias, this.tarjetaAdicionalComponent.getMantenimiento(2));
        // Para Tramite y documentos del tramite
        this.rqMantenimiento = this.tramiteDatosComponent.previoGrabarTramite(this.rqMantenimiento);
        //this.componentedocs = this.tramiteDatosComponent.getComponenteDocumentos();
        if (!this.tramiteDatosComponent.getValidarRequisitos(this.componentehijo, this.rqMantenimiento)) {
            return;
        }
        super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        if (this.estaVacio(this.solicitudComponent.registro.cuposugerido) || this.estaVacio(this.solicitudComponent.registro.cuposolicitado) || this.estaVacio(this.solicitudComponent.registro.cupoautorizado)
            || this.estaVacio(this.solicitudComponent.registro.formadepago) || this.estaVacio(this.solicitudComponent.registro.tipopago)
            || this.estaVacio(this.solicitudComponent.registro.estadocuenta) || this.estaVacio(this.solicitudComponent.registro.entregatarjeta) || this.estaVacio(this.solicitudComponent.registro.nombretarjeta)) {
            this.mostrarMensajeError('COMPLETE EL FORMULARIO');
            return false;
        }

        if (this.datosGeneralesComponent.editable) {
            this.mostrarMensajeError('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[DATOS GENERAL]');
            return false
        }

        if (this.solicitudComponent.registro.formadepago == 'D') {
            if (this.estaVacio(this.solicitudComponent.registro.coperaciondebito)) {
                this.mostrarMensajeError('SELECCIONE OPERACIÓN VISTA A LA CUAL SE REALIZARA EL DÉBITO.');
                return false
            }
        }

        let ltarjetasadicioneles = this.tarjetaAdicionalComponent.lregistros.filter(o => { return o.cupoautorizado > this.solicitudComponent.registro.cupoautorizado });
        if (ltarjetasadicioneles.length > 0) {
            ltarjetasadicioneles.forEach(o => {
                this.mostrarMensajeError('LA TARJETA ADICIONAL DE LA PERSONA [' + o.nombretarjeta + '] NO PUEDE SOLICITAR UN CUPO MAYOR QUE LA PERSONA PRINCIPAL');
            });
            return false
        }

        return true;
    }

    public postCommit(resp: any) {
        this.solicitudComponent.postCommit(resp);
        this.tarjetaAdicionalComponent.postCommit(resp);
        if (resp.cod === 'OK') {
            console.log('RESPUESTA POST COMMIT', resp);
            this.datosGeneralesComponent.deshabilitarEdicion();
            this.descargarReporteSolicitudTarjeta();
        }
        this.tramiteDatosComponent.procesarPostCommit(resp);
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        const consultaVincFam = super.crearConsulta('TperTipoVinculacion', 'Y', 't.nombre', {}, {});
        consultaVincFam.cantidad = 30;
        this.addConsultaCatalogos('VINFAMILIAR', consultaVincFam, this.tarjetaAdicionalComponent.ltipovinculacion, super.llenaListaCatalogo, 'pk');

        const consultaMotivoNegacion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9418 });
        consultaMotivoNegacion.cantidad = 50;
        this.addConsultaCatalogos('MOTIVONEGACION', consultaMotivoNegacion, this.lmotivonegacion, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }

    public llenarAgencia(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        this.componentehijo.solicitudComponente.lagenciastotal = pListaResp;
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;

        if (componente.lsucursales.length > 1) {
            componente.solicitudComponent.registro.csucursal = 99; // por defecto administracion central
            componente.fijarListaAgencias(componente.solicitudComponent.registro.csucursal, componente);
        }
    }

    fijarListaAgencias(csucursal: any, componente = null) {
        this.lagencias = [];

        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
        if (componente === null) {
            this.solicitudComponent.registro.cagencia = this.lagencias[0].value;
        } else {
            componente.solicitudComponent.registro.cagencia = this.lagencias[0].value;
        }


    }

    public descargarReporteSolicitudTarjeta(): void {

        if (this.estaVacio(this.mcampos.csolicitud)) {
            return this.mostrarMensajeError('FALTA EL CODIGO DE LA SOLICITUD.')
        }
        this.jaspersolicitudtarjeta.nombreReporteJasper = '37/solicitudtarjetacredito.jasper';
        this.jaspersolicitudtarjeta.nombreArchivo = 'SOLICITUD_TARJETA_' + this.mcampos.csolicitud;

        // Agregar parametros
        this.jaspersolicitudtarjeta.parametros.csolicitud = Number(this.mcampos.csolicitud);
        this.jaspersolicitudtarjeta.parametros.cpersona = this.mcampos.cpersona + "|long";

        this.jaspersolicitudtarjeta.generaReporteCore();
    }

    public dialogoMotivosNegacionCredito(event: any) {

        if (this.tramiteDatosComponent.bpmresultadotarea != "N") return this.grabarEjecutarBpm(event); // Diferente a N procede a ejecutar

        if (event.resultado != true) return this.grabarEjecutarBpm(event); // False no graba

        this.mostrarMotivosNegacion = true;
    }

    public confirmarMotivo() {
        this.solicitudComponent.registro.motivonegacionccatalogo = 9418;
        this.grabarEjecutarBpm({ resultado: true });
        this.mostrarMotivosNegacion = false;
    }

}
