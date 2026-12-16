import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { FiltrosSeguimientoComponent } from '../submodulos/filtros-seguimiento/componentes/_filtrosSeguimiento.component';
import { environment } from 'src/environments/environment';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta, Mantenimiento } from '@cima/libreria/servicios/cima-lib-dto.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-seguimiento-credito',
    templateUrl: 'seguimientocredito.html',
    standalone: true,
    imports: [SharedModule, DocsTransaccionModule, JasperModule, FiltrosSeguimientoComponent]
})
export class SeguimientoCreditoComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(FiltrosSeguimientoComponent, { static: true })
    private filtro: FiltrosSeguimientoComponent;

    @ViewChild(DocsTransaccionComponent, { static: true })
    docsportransaccion: DocsTransaccionComponent;

    @ViewChild('jasperDoc', { static: false })
    public jasperDoc: JasperComponent;

    public crolUsuario = "0";
    public codigoestatusoperacion = 'NO-ESTATUS-CREDITO-LISTAR';
    public codigocargadocumento = 'CARGADOCUMENTO';
    public lcestatusoperacion = [];
    public mostrarReporteJustificativo = false;
    msgs: Message[];
    public mostrarDialogoSubirArchivos = false;
    public esCargaDeArchivo = false;
    public tieneObservacionRegistrado = false;
    public ctransaccionSeguimientoCredito: number = 1014;
    public filtrarObservacion: boolean = false;
    public filtrarUsuarioEjecutivo: boolean = false;
    public filtrarNumeroPermitidoDoc: boolean = true;
    public idRelacionadoSeleccionado: string = '';
    public numeroDocPermitido;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcarOperacion', 'TCAROPERACION', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        this.crolUsuario = this.appService.crol;
        super.init(this.formFiltros);
        this.componentedocs = this.docsportransaccion;
        this.componentedocs.cmodulodocs = this.mod;
        this.componentedocs.ctransacciondocs = this.ctransaccionSeguimientoCredito;
        this.consultarCatalogos();
    }

    public ngAfterViewInit(): void {
        //RENDERIZAR CIERTOS ELEMENTOS DE LA VISTA DE MANTENIMIENTO SEGUIMIENTO
        if (this.tran === 1014) {
            this.filtrarObservacion = false;
            this.filtrarUsuarioEjecutivo = true;
            this.filtrarNumeroPermitidoDoc = true;
            // this.filtrarAgencias = true;
        } else {
            //RENDERIZAR CIERTOS ELEMENTOS DE LA VISTA DE CONSULTA SEGUIMIENTO
            this.filtrosRequeridosEnConsulta();
        }
    }

    filtrosRequeridosEnConsulta() {
        this.filtrarObservacion = true;
        this.filtrarNumeroPermitidoDoc = false;
        //this.filtrarDocumentos = false;
        if (this.tran === 1015) { //jefe agencia
            this.filtrarUsuarioEjecutivo = false;
        }
        if (this.tran === 1016) { //asesor de credito
            this.filtrarUsuarioEjecutivo = true;
        }
        if (this.tran === 1017) { //responsable agencia
            this.filtrarUsuarioEjecutivo = false;
        }
    }

    actualizar() {
        super.actualizar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        this.evaluarRegistro(registro);
        this.componentedocs.valoridrelacionado = registro.pk;
        this.componentedocs.consultarDocumentos();
        this.mcampos.comentariodestinodisable = !!registro.mdatos.comentariodestino;
        this.completarCampoDestinoEspecifico(registro);
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.limpiarConsulta();
        const validar = this.validarFechasIngresadas();
        if (validar) {
            return;
        }
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fvigencia', null, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nombre', 'i.pk.cpersona = t.cpersona');
        consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona = t.cpersona');
        if (this.filtrarNumeroPermitidoDoc) {
            consulta.addSubqueryPorSentencia(`select COUNT(*) from TgenArchivoDetalle tad JOIN TdocTipoRegistro ttr ON tad.pk = ttr.carchivo WHERE` +
                ` ttr.idrelacionado = t.pk and TO_CHAR(COALESCE(tad.fmodificacion, tad.fingreso), 'YYYYMMDD') != '${this.fechaactualinteger}'`, 'numeroDocSubido');
        }
        consulta.addSubquery('TcarOperacionDatos', 'comentariodestinoespecifico', 'comentariodestino', 'i.pk = t.pk');
        consulta.addSubquery('TcarOperacionDatos', 'comentarioadicional', 'comentarioadicional', 'i.pk = t.pk');
        consulta.cantidad = 30;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {

        this.limpiarFiltros();

        //Armar la condicion fecha de inicio y fecha fin
        const finicion = this.fechaToInteger(this.filtro.mcampos.finicio);
        const ffin = this.fechaToInteger(this.filtro.mcampos.ffin);

        this.mfiltrosesp.fapertura = `BETWEEN ${finicion} AND ${ffin}`;
        this.mfiltrosesp.requiereseguimiento = `= 1 OR requiereseguimiento IS NULL`;
        if (this.tran === 1014) {
            this.mfiltrosesp.pk = `NOT IN (SELECT ttr.idrelacionado FROM TdocTipoTransaccion tt INNER JOIN TdocTipoRegistro ttr ON ttr.csecuenciaparam = tt.pk WHERE tt.ctransaccion = ${this.ctransaccionSeguimientoCredito} AND tt.cmodulo = ${this.mod})`;
        }
        if (this.tran === 1015 || this.tran === 1016 || this.tran === 1017) {
            this.mfiltrosesp.pk = `IN (SELECT ttr.idrelacionado FROM TdocTipoTransaccion tt INNER JOIN TdocTipoRegistro ttr ON ttr.csecuenciaparam = tt.pk WHERE tt.ctransaccion = 1014 AND tt.cmodulo = ${this.mod})`;
        }

        //Armar la condicion cestatus
        const cestatusstring = this.lcestatusoperacion.join(", ");
        this.mfiltrosesp.cestatus = `IN (${cestatusstring})`;

        //Armar la condicion por cusuarioejecutivo
        if (this.filtrarUsuarioEjecutivo) {
            const cusuarioejecutivo = this.appService.dtoServicios.mradicacion.cusuario;
            this.mfiltrosigual.cusuarioejecutivo = `${cusuarioejecutivo}`;
        }

        //Armar la condicion agencia
        if (!this.estaVacio(this.filtro.mcampos.cagencia) && !this.estaVacio(this.filtro.mcampos.csucursal)) {
            this.mfiltrosesp.cagencia = `= ${this.filtro.mcampos.cagencia}`;
            this.mfiltrosesp.csucursal = `= ${this.filtro.mcampos.csucursal}`;
        }

        //Armar la condicion cpersona
        if (!this.estaVacio(this.filtro.mcampos.cpersona)) {
            this.mfiltrosesp.cpersona = `= ${this.filtro.mcampos.cpersona}`;
        }

        //Armar la condicion observacion
        if (this.filtrarObservacion) {
            this.mfiltrosesp.observacion = `IS NOT NULL`;
        }
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    //Validar que las fechas de inicio y fin esten ingresados
    validarFechasIngresadas(): Boolean {
        if (this.estaVacio(this.filtro.mcampos.finicio)) {
            this.mostrarMensajeError("INGRESE LA FECHA DESDE.");
            return true;
        }

        if (this.estaVacio(this.filtro.mcampos.ffin)) {
            this.mostrarMensajeError("INGRESE LA FECHA HASTA.");
            return true;
        }
        return false;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod === 'OK' && resp.TCAROPERACION) {
            super.postQueryEntityBean(resp);
        }
    }
    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        //mantenimiento subir el documento
        if (this.esCargaDeArchivo) {
            // this.componentedocs.lregistrosRespaldo;
            this.componentedocs.valoridrelacionado = this.idRelacionadoSeleccionado;
            //mantenimiento observacion
        } else {
            this.lmantenimiento = [];
            if (!this.validaOperacion()) {
                return;
            }
            this.crearDtoMantenimiento();
        }
        this.rqMantenimiento.esCargaDeArchivo = this.esCargaDeArchivo;
        this.rqMantenimiento.registrarNuevoDoc = this.componentedocs.registrarNuevoDoc;
        this.rqMantenimiento.tieneDocJustificativo = this.tieneCamposJustificativo(this.registro);
        super.grabar();
    }

    public crearDtoMantenimiento() {
        this.actualizar();
        const mantenimiento = super.getMantenimiento(1);
        this.verificarlistaupdate(mantenimiento);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    verificarlistaupdate(mantenimiento: Mantenimiento) {
        mantenimiento.upd = mantenimiento.upd.filter(item => item.pk === this.registro.pk);
    }

    public postCommit(resp: any) {
        if (!this.esCargaDeArchivo) {
            // this.descargarDocumentoJustificativo();
            this.obtenerTablaPagos();
            super.postCommitEntityBean(resp);
        } else {
            if (resp.cod == 'OK') {
                this.mostrarDialogoSubirArchivos = false;
                this.mostrarMensajeSuccess("TRANSACCIÓN FINALIZADA CORRECTAMENTE")
            }
        }

    }

    //Metodo que consulta el catalogo de cestatus para TcarOperacion y el parametro para filtrar los cestatus que no se requieran
    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();
        const consEst = super.crearConsulta('TcarEstatus', 'Y', 't.pk', {}, {}, {});
        this.addConsultaCatalogos('ESTADOOPERACIONES', consEst, null, super.llenaListaCatalogo, 'pk');

        const valorParametro = { 'pk.codigo': this.codigoestatusoperacion };
        const conTipProcesos = super.crearConsulta('TcarParametros', 'N', 't.pk.codigo', {}, {}, valorParametro);
        this.addConsultaCatalogos('ESTADOSIGNORAR', conTipProcesos, null, super.llenaListaCatalogo, 'pk.codigo');

        const valorParametro2 = { 'pk.codigo': this.codigocargadocumento };
        const conNumeroDocPermitido = super.crearConsulta('TdocParametros', 'N', 't.pk.codigo', {}, {}, valorParametro2);
        this.addConsultaCatalogos('NUMERODOCPERMITIDO', conNumeroDocPermitido, null, super.llenaListaCatalogo, 'pk.codigo');

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp: any) {
        if (resp.cod === 'OK') {
            let cestatusignorar = [];
            if (!this.estaVacio(resp.ESTADOSIGNORAR) && resp.ESTADOSIGNORAR.texto) {
                cestatusignorar = resp.ESTADOSIGNORAR.texto.split(",");
            }

            if (!this.estaVacio(resp.ESTADOOPERACIONES)) {
                this.lcestatusoperacion = resp.ESTADOOPERACIONES
                    .filter(item => !cestatusignorar.includes(item.pk))
                    .map(item => `'${item.pk}'`);
            }

            if (!this.estaVacio(resp.NUMERODOCPERMITIDO && resp.NUMERODOCPERMITIDO.numero)) {
                this.numeroDocPermitido = resp.NUMERODOCPERMITIDO.numero;
            }
        }
    }

    /**
     * Metodo que valida que el campo observacion este con datos para realizar el grabar
     * @returns
     */
    private validaOperacion(): boolean {
        if (this.estaVacio(this.registro.mdatos.comentariodestino)) {
            this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'DESCRIPCIÓN DESTINO ESPECIFICO REQUERIDO' }];
            return false;
        }
        if (this.estaVacio(this.registro.observacion)) {
            this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'SE REQUIERE ESCOGER UNA OPCIÓN PARA ¿MONTO INVERTIDO CORRECTAMENTE?' }];
            return false;
        }
        if (this.estaVacio(this.registro.mdatos.comentarioadicional)) {
            this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'COMENTARIO REQUERIDO' }];
            return false;
        }
        return true;
    }

    /**
     * Metodo para que renderize de manera dinamica los elementos de la vista
     * @param reg
     */
    private evaluarRegistro(reg: any) {
        this.esCargaDeArchivo = false;
        if (this.estaVacio(reg.observacion)) {
            this.tieneObservacionRegistrado = false;
        } else {
            this.tieneObservacionRegistrado = true;
        }
    }

    /**
     * Metodo que limpia la consulta que realizo al consultar la tabla pagos de
     * tcaroperacion
     */
    public limpiarConsulta() {
        delete this.rqConsulta.coperacion;
        delete this.rqConsulta.mdatos.CODIGOCONSULTA;
    }

    /**
     * Metodo para subir documento alfresco
     * @param reg
     */
    private subirArchivos(reg: any) {
        this.msgs = [];
        this.limpiarMensajes();
        this.esCargaDeArchivo = true;
        this.componentedocs.valoridrelacionado = reg.pk;
        this.componentedocs.consumirClaseVerificarUltimoDoc = true;
        this.componentedocs.consultarDocumentos();
        this.mostrarDialogoSubirArchivos = true;
        this.idRelacionadoSeleccionado = reg.pk;
    }

    /**
     * Metodo para obtener y descargar sin abrir el visor pdf
     */
    public obtenerTablaPagos() {
        this.mfiltrosigual.coperacion = this.registro.pk;
        const rqConsulta: any = new Object();
        rqConsulta.coperacion = this.mfiltrosigual.coperacion;
        rqConsulta.CODIGOCONSULTA = 'CONSULTATABLAPAGOSCARTERA';
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.descargarDocumentoJustificativo(resp.TOTALES[0].valcuo);
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    public descargarDocumentoJustificativo(saldoActual: any) {
        this.jasperDoc.nombreReporteJasper = '7/justificativoseguicredito.jasper';
        this.jasperDoc.nombreArchivo = 'JUSTIFICATIVO_SEGUIMIENTO_DE_CREDITO_' + this.registro.cpersona;
        this.jasperDoc.parametros.cpersona = this.registro.cpersona;
        this.jasperDoc.parametros.coperacion = this.registro.pk;
        this.jasperDoc.parametros.nombreSucursal = this.appService.dtoServicios.mradicacion.nsucursal;
        this.jasperDoc.parametros.fecha = this.integerToFormatoFechaISO(this.fechaactualinteger);
        this.jasperDoc.parametros.saldoactual = saldoActual + "|number";
        this.jasperDoc.parametros.fapertura = this.integerToFormatoFechaISO(this.registro.fapertura);
        this.jasperDoc.parametros.observacion = this.registro.observacion;
        this.jasperDoc.parametros.comentarioadicional = this.registro.mdatos.comentarioadicional;
        this.jasperDoc.parametros.comentariodestino = this.registro.mdatos.comentariodestinoespecifico;
        this.jasperDoc.parametros.nasesor = this.appService.dtoServicios.mradicacion.np;
        this.jasperDoc.descargarReporte();
    }

    private limpiarFiltros() {
        delete this.mfiltrosigual.coperacion;
        delete this.mfiltrosigual.cusuarioejecutivo;
        delete this.mfiltrosesp.fapertura;
        delete this.mfiltrosesp.cestatus;
        delete this.mfiltrosesp.cagencia
        delete this.mfiltrosesp.csucursal
        delete this.mfiltrosesp.cpersona
        delete this.mfiltrosesp.observacion
    }

    private tieneCamposJustificativo(reg: any): boolean {
        if (this.estaVacio(reg.observacion)
            || this.estaVacio(reg.mdatos.comentariodestino)
            || this.estaVacio(reg.mdatos.comentarioadicional)) {
            return false;
        } else {
            return true;
        }
    }

    private completarCampoDestinoEspecifico(registro: any) {
        //S = Si, N = No, P = Parcial
        if (registro.observacion && !['N', 'S', 'P'].includes(registro.observacion)) {
            registro.mdatos.comentariodestino = registro.observacion;
            registro.observacion = null;
        }
    }

}
