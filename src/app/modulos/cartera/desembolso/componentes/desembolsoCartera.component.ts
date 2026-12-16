import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DesembolsoCajaComponent } from './_desembolsoCaja.component';
import { DesembolsoCuentaComponent } from './_desembolsoCuenta.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { DocsTramitesComponent } from '@cima/modulos/documentos/util/docstramites/componentes/docsTramites.component';
import { v4 as uuidv4 } from 'uuid';
import { Message } from '@cima/libreria/Message';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-desembolso',
    templateUrl: 'desembolsoCartera.html',
    standalone: true,
    imports: [SharedModule, DesembolsoCajaComponent, DesembolsoCuentaComponent, LovOperCarteraComponent, JasperModule, DocsTramitesModule],
})
export class DesembolsoCarteraComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraComponent, { static: false })
    private lovOperacion: LovOperCarteraComponent;

    @ViewChild(DesembolsoCuentaComponent, { static: true })
    public desembolsoCuenta: DesembolsoCuentaComponent;

    @ViewChild(DesembolsoCajaComponent, { static: true })
    public desembolsoCaja: DesembolsoCajaComponent;

    @ViewChild('transferencia', { static: false })
    public jaspertransferencia: JasperComponent;

    @ViewChild('boletos', { static: false })
    public jasperboleto: JasperComponent;

    @ViewChild('sorteoComponente', { static: false })
    public sorteoComponente: DocsTramitesComponent;

    @ViewChild('boletoComponente', { static: false })
    public boletoComponente: DocsTramitesComponent;

    public msgserror: Message[];

    imprimirdocumentos = false;
    tieneboletos = false;


    // Diferencia entre el monto a desembolsar y el desglose de desembolso.
    private diferencia = 0;
    listaoperacion = [];
    mostrarDialogoOperaciones = false;
    opeprecancelacion = {};
    operacionSeleccionado = false;

    //parametroas para reportes
    escartera: boolean = true;
    identificacion: string = null;
    nproducto: string = null;
    cdocumentoSorteo: number = 12;
    cdocumentoBoleto: number = 13;

    //CONTROL DE LA CONSULTA PARA REFRESCAR LOS DOCUMENTOS
    consultaDocs: boolean = false;

    //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
    porcentajeCompresion: string = null;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'SALDODESEMBOLSO', false, true);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }



    // Inicia CONSULTA *********************
    consultar() {
        if (!this.validaOperacion()) {
            return;
        }
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.rqConsulta.CODIGOCONSULTA = 'DATOSDESEMBOLSO';
        this.rqConsulta.coperacion = this.mcampos.coperacion;
        const consultaCaja = this.desembolsoCaja.crearDtoConsulta(this.mcampos.coperacion);
        this.addConsultaPorAlias('CAJA', consultaCaja);
        const consultaCuenta = this.desembolsoCuenta.crearDtoConsulta(this.mcampos.coperacion);
        this.addConsultaPorAlias('CUENTAS', consultaCuenta);
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.desembolsoCaja.postQuery(resp);
        this.desembolsoCuenta.postQuery(resp);
        this.manejaRespuestaDatosOperacion(resp);
    }

    // Fin CONSULTA *********************

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrop = {};
        mfiltrop['pk.codigo'] = 'PORCENTAJE_COMPRESION_PDF';
        const consultaParam = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrop, null);
        this.addConsultaCatalogos('PORCENCOMPRESION', consultaParam, null, null);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {

        if (resp.PORCENCOMPRESION) {
            this.porcentajeCompresion = resp.PORCENCOMPRESION?.texto;
        }
    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        if (!this.validaOperacion()) {
            return;
        }
        if (this.diferencia !== 0) {
            super.mostrarMensajeError('MONTO A DESEMBOLSAR NO DESGLOSADO EN LAS FORMAS DE DESEMBOLSO ');
            return;
        }
        if (this.rqMantenimiento.creditoprecancelar != undefined && this.rqMantenimiento.creditoprecancelar == 1) {
            if (this.rqMantenimiento.coperacionprecancelar == undefined) {
                this.mostrarDialogoOperaciones = true;
                this.msgserror = [];
                let msg = (this.rqMantenimiento.creditoprecancelar == 1) ? "SELECCIONE UNA OPERACION A PRECANCELAR (OBLIGATORIO)" : "SELECCIONE UNA OPERACION A PRECANCELAR "
                this.msgserror = [{ id: uuidv4(), severity: 'error', summary: msg }];
                return;
            }
        }
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
        this.rqMantenimiento.cpersonaTD = this.mcampos.cpersona;
        super.addMantenimientoPorAlias(this.desembolsoCaja.alias, this.desembolsoCaja.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.desembolsoCuenta.alias, this.desembolsoCuenta.getMantenimiento(2));
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    public postCommit(resp: any) {
        this.tieneboletos = false;
        // this.datosComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.datosComponent.alias));
        if (resp.cod === 'OK') {
            this.mcampos.csolicitud = resp.csolicitud;
            this.imprimirdocumentos = true;
        }
        else {
            if (resp.creditoprecancelar != undefined) {
                this.rqMantenimiento.creditoprecancelar = resp.creditoprecancelar;
                this.listaoperacion = resp.listaoperacion;
                this.mostrarDialogoOperaciones = this.listaoperacion.length > 0 ? true : false;
                this.msgserror = [];
                if (resp.msgusu != undefined) {
                    this.msgserror = [{ id: uuidv4(), severity: 'error', summary: resp.msgusu }];
                }
            }
        }
        if (resp.tieneboletos != undefined && resp.tieneboletos) {
            this.tieneboletos = true;
        }
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionCartera(resp: any) {
        this.consultaDocs = false;
        if (resp.cod !== 'OK') {
            return;
        }

        if (resp.OPERACION[0].cusuarioepertura === 'BDW') {
            return;
        }

        this.mcampos.cpersona = resp.OPERACION[0].cpersona;
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        this.nproducto = resp.TCAROPERACION[0].n_producto;
        this.identificacion = resp.OPERACION[0].identificacion;
        this.desembolsoCuenta.mcampos.cpersona = this.mcampos.cpersona;
        this.mcampos.firmadigital = resp.OPERACION[0].n_firmadigital;
        this.consultar();
        setTimeout(() => {
            this.consultaDocs = true;
        }, 100);
    }
    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionCartera(): void {
        this.lovOperacion.mfiltros.cestatus = 'APR';
        this.lovOperacion.mfiltrosesp.cusuarioapertura = `not in ('BDW')`
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion de cartera. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        this.consultaDocs = false;
        this.nproducto = reg.registro.nproducto;
        this.identificacion = reg.registro.mcampos.identificacion;
        this.mcampos.cpersona = reg.registro.mcampos.cpersona;
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.csolicitud = reg.registro.csolicitud;
        this.desembolsoCuenta.mcampos.cpersona = this.mcampos.cpersona;
        this.mcampos.firmadigital = reg.registro.firmadigital;
        this.consultar();

        setTimeout(() => {
            this.consultaDocs = true;
        }, 100);
    }

    private validaOperacion(): boolean {
        if (this.mcampos.coperacion === undefined || this.mcampos.coperacion === null) {
            super.mostrarMensajeError('NÚMERO DE OPERACIÓN A DESEMBOLSAR REQUERIDA');
            return false;
        }
        return true;
    }

    manejaRespuestaDatosOperacion(resp: any) {
        const msgs = [];
        if (resp.cod === 'OK') {
            const msaldo = resp.SALDODESEMBOLSO[0];
            this.mcampos.montodesembolsar = msaldo.montodesembolsar;
            this.mcampos.descuento = msaldo.descuento;
            this.mcampos.gastosFinanciados = msaldo.gastosFinanciados;
            this.mcampos.monto = msaldo.monto;
            this.mcampos.arreglopagos = msaldo.arreglopagos;
            this.mcampos.asistenciamedica = msaldo.asistenciamedica;
            this.mcampos.fogeps = msaldo.fogeps;

            const moperacion = resp.OPERACION[0];
            this.mcampos.cpersona = moperacion.cpersona;
            this.mcampos.npersona = moperacion.n_persona;
            this.mcampos.cmoneda = moperacion.cmoneda;
            this.mcampos.cmoneda = moperacion.n_moneda;
            this.mcampos.cpersona = moperacion.cpersona;
            this.mcampos.instruccionoperativa = moperacion.instruccionoperativa;
        }
        this.lconsulta = [];
    }

    calculaDiferencia() {
        this.diferencia = this.mcampos.montodesembolsar - this.desembolsoCaja.caja - this.desembolsoCuenta.cuentas;
        return this.diferencia;
    }

    seleccinarOperaprecancelacion(operacion) {
        this.opeprecancelacion = operacion;
        this.rqMantenimiento.coperacionprecancelar = operacion.coperacion;
        this.rqMantenimiento.creditoprecancelar = 1
    }

    mostrarModalOperaciones() {
        this.mostrarDialogoOperaciones = true;
    }


    descargarNuevoReporteTransferencia(): void {
        this.sorteoComponente.mcampos.coperacion = String(this.mcampos.coperacion);
        this.sorteoComponente.mcampos.idrelacionado = String(this.mcampos.coperacion);

        this.sorteoComponente.mcampos.nombreReporteJasper = '5/solicitud_transferencia_sorteo.jasper';
        this.sorteoComponente.mcampos.nombreArchivo = 'TRANSFERENCIA SORTEO_' + this.mcampos.coperacion;
        // Agregar parametros
        this.sorteoComponente.mcampos.parametros = {};
        this.sorteoComponente.mcampos.parametros.coperacionexterno = this.mcampos.coperacion;
        this.sorteoComponente.mcampos.parametros.cpersona = this.mcampos.cpersona + '|long';
        this.sorteoComponente.mcampos.parametros.nproducto = this.nproducto;
        this.sorteoComponente.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

        //Parametro para no ejecutar firma de documento del asesor
        this.sorteoComponente.mcampos.asesor = 'false';

        //Parametro para ejecutar firma de documento del asesor del desembolso
        this.sorteoComponente.mcampos.asesorDesembolso = true;
        this.sorteoComponente.mcampos.posxd = 400;
        this.sorteoComponente.mcampos.posyd = 150;
        this.sorteoComponente.mcampos.paginad = 1;

        //Parametro para no vaya por el proceso TBPMTAREADOCUMENTO
        this.sorteoComponente.mcampos.firmaCartera = true;

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.sorteoComponente.mcampos.rutas = this.inicializarRutas();

        this.sorteoComponente.ejecutarFirma();
    }

    descargarNuevoReporteBoletos(): void {
        this.boletoComponente.mcampos.coperacion = String(this.mcampos.coperacion);
        this.boletoComponente.mcampos.idrelacionado = String(this.mcampos.coperacion);

        this.boletoComponente.mcampos.nombreReporteJasper = '5/documentocupon.jasper';
        this.boletoComponente.mcampos.nombreArchivo = 'CUPON SORTEO' + this.mcampos.coperacion;

        //PERMITE SUBIR DE FORMA DIRECTA EL DOCUMENTO SIN FIRMAS SOLO EL REPORTE
        this.boletoComponente.mcampos.nofirmar = true;
        // Agregar parametros
        this.boletoComponente.mcampos.parametros = {};
        this.boletoComponente.mcampos.parametros.coperacionexterno = this.mcampos.coperacion;
        this.boletoComponente.mcampos.parametros.cmoduloorigen = this.mod;

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.boletoComponente.mcampos.rutas = this.inicializarRutas();
        this.boletoComponente.ejecutarFirma();
    }

    inicializarRutas() {
        return {
            anio: String(this.anioactual),
            mes: String(this.mesactual),
            dia: String(this.diaactual),
            sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
            identificacion: this.identificacion,
            solicitud: String(this.mcampos.csolicitud),
            coperacion: String(this.mcampos.coperacion)
        };
    }

}
