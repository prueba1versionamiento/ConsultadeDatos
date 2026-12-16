import { ChequesLocalesComponent } from './../../../../caja/cheques/componentes/cheques.component';
import { AltaDenominacionComponent } from './../../../../caja/altadenominacion/componentes/altaDenominacion.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';

import { ConfirmationService, SelectItem } from 'primeng/api';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { environment } from 'src/environments/environment';
import { ImpresionService } from '@cima/util/servicios/impresion.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ImprimirComponent } from '@cima/util/componentes/imprimircaja/componentes/imprimir.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { ChequesLocalesModule } from '@cima/modulos/caja/cheques/cheques.module';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { CreacionTerceraPersonaComponent } from '@cima/modulos/personas/creaciontercerapersona/componentes/creacionTerceraPersona.component';
import { CreacionTerceraPersonaModule } from '@cima/modulos/personas/creaciontercerapersona/creacionTerceraPersona.module';

@Component({
    selector: 'app-deposito',
    templateUrl: 'deposito.html',
    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, ImprimirComponent, JasperModule, AltaDenominacionComponent, ChequesLocalesModule, ConfirmDialogModule, CreacionTerceraPersonaModule]
})
export class DepositoComponent extends BaseComponent implements OnInit {

    @ViewChild(LovOperVistaComponent, { static: true })
    private lovOperacionVista: LovOperVistaComponent;

    @ViewChild(CreacionTerceraPersonaComponent, { static: true })
    private creacionTerceraPersona: CreacionTerceraPersonaComponent;

    @ViewChild(ImprimirComponent, { static: false })
    private imprimir: ImprimirComponent;

    @ViewChild(ChequesLocalesComponent, { static: false })
    private cheques: ChequesLocalesComponent;

    @ViewChild(AltaDenominacionComponent, { static: false })
    private billetes: AltaDenominacionComponent;

    @ViewChild('lavado', { static: false })
    public lavado: JasperComponent;

    @ViewChild('altadenominacion', { static: false })
    public altadenominacion: JasperComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('tbldeposito', { static: false }) tbldeposito: ElementRef;

    @ViewChild('numpapeleta', { static: false }) numpapeleta: ElementRef;

    public ltipoidentificacion: SelectItem[] = [{ label: '...', value: null }];
    public listasorteo: SelectItem[] = [{ label: '---------', value: 0 },
    { label: '50 DOLARES (3 - BOLETOS)', value: 50 },
    { label: '150 DOLARES (8 - BOLETOS)', value: 150 }
    ];

    public loperacioncartera: any[] = [];
    public lmotivotransaccion: SelectItem[] = [{ label: '...', value: null }];
    public cdetallemotivo: any;

    consultaRubros = true;

    public total = 0;

    public condiciongironombre: string;

    public condiciongirocomentario: string;

    public mostrarDialogoCondicionesGiro = false;

    public esdepositoinicial = false;

    public lineaimporg = null;

    public lineaimp = null;

    public lado = null;

    public controllavado = false;
    public controaltadenominacion = false;
    public montoAcumulado = 0;

    public licitudfondos = false;
    public isFrmAltaDenominacion = false;

    public imprimeLicitud = false;
    public imprimeAltaDenominacion = false;
    public esRepresentanteLicitud = false;
    public depositoinicial = 0;
    public montoadicionalsorteo = 0;

    public fechaReporteLicitudActualizado = 0;
    public fechaReporteLicitudActualizado_v2 = 0;

    public efectivo = 0;
    public cheque = 0;

    //MOSTRAR DIALOGO
    public parametroAlerta: string = 'MOSTRAR-ALERTA-DAQUICORP';
    public parametroMensaje: string = 'MENSAJE-DIALOGO-DAQUICORP';
    public mostrarDialogoDaquicorp: boolean = false;
    public mensajeDialogo: any = '';
    private depositoEnProceso = false;
    public mostrarDialogoLicitud = false;
    public cerrarDialogoLicitud = false;
    private secuenciaDocumentoLicitud = null;
    public mostrarDialogoCrearTerceraPersona = false;
    public actualizarDatosTerceraPersona = false;
    public mostrarReporte = false;

    //MODULO Y TRANSACCION PARA CONTROL DE BILLETES DE ALTA DENOMINACION
    private MODULO_VISTA = 5;
    private DEPOSITO_SIN_LIBRETA = 1;
    private DEPOSITO_CON_LIBRETA = 8;
    private DEPOSITO_APERTURA = 5;
    private DEPOSITO_CUENTA_RECOLECTORA = 25;
    private DEPOSITO_CERTIFICADO_DE_APORTACION = 26;
    private DEPOSITO_COMPLETAR_CERTIFICADO_DE_APORTACION = 850;

    public CATALOGO_CON_COSTO = 500;
    public textoimpresion: string;
    public presentarcarteraoperaciones = false;
    public campolibretaoblig = true;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService, public alertService: AlertService, public impresionService: ImpresionService) {
        super(router, appService, 'DtoRubro', 'RUBROS', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        this.depositoEnProceso = false;
        super.init();
        // this.consultar(); // habilitar para rubros dinamicos.
        this.llenarRubros(); // para rubros estaticos.
        if (this.tran === 5) {
            // la transaccion 5 es deposito inicial.
            this.esdepositoinicial = true;
            this.lovOperacionVista.mfiltros.cestatus = 'APR';
        }
        this.consultarParametro();
        this.ltipoidentificacion = [];
        this.ltipoidentificacion.push({ label: '...', value: null });
        this.ltipoidentificacion.push({ label: 'CÉDULA', value: 'C' });
        this.ltipoidentificacion.push({ label: 'PASAPORTE', value: 'E' });
    }

    actualizar() {
        super.actualizar();
    }

    private llenarRubros() {
        this.lregistros = [];
        this.lregistros.push({ idreg: 1, rubro: 1, nombre: 'EFECTIVO', monto: null });
        if (this.tran !== 26) {
            this.lregistros.push({ idreg: 2, rubro: 2, nombre: 'CHEQUES', monto: null });
        }
    }

    actualizarMonto() {

        this.lregistros.forEach(registro => {
            if (registro.rubro == 1) {
                if (registro.monto == null)
                    registro.monto = this.montoadicionalsorteo;
                else
                    registro.monto = this.depositoinicial + this.montoadicionalsorteo;
            }

        });
        this.sumaTotal();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.rqConsulta.mdatos.CODIGOCONSULTA = 'RUBROSTRANSACCION';
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fingreso', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania=t.ccompania and i.pk.csucursal=t.csucursal');
        consulta.addSubquery('TgenTransaccion', 'nombre', 'ntran', 'i.pk.cmodulo=t.cmodulo and i.pk.ctransaccion=t.ctransaccion');
        consulta.addSubquery('TvisOperacion', 'nombre', 'ncliente', 'i.pk=t.pk.coperacion');

        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosigual.pk_fcontable = this.appService.dtoServicios.mradicacion.fcontable;
        this.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    }


    /**Se llama automaticamente luego de ejecutar una consulta.7 */
    public postQuery(resp: any) {
        this.montoadicionalsorteo = 0;
        if (this.consultaRubros) {
            super.postQueryEntityBean(resp);
        } else {
            const objresp = resp['VISTA'];
            if (objresp !== undefined) {
                this.mcampos.npersona = objresp.nombre;
            }
        }
        if (resp.cod == 'OK') {
            if ("MOSTRARDIALOGODAQUICORP" in resp) {
                this.obtenerValorParametro(resp.MOSTRARDIALOGODAQUICORP);
            }

            if ("MENSAJEDIALOGODAQUICORP" in resp) {
                this.obtenerMensajeDialogo(resp.MENSAJEDIALOGODAQUICORP);
            }
        }
        if (typeof (resp.FECHAREPORTESLICITUD) != "undefined") {
            this.fechaReporteLicitudActualizado = resp.FECHAREPORTESLICITUD.numero;
        }
        if (typeof (resp.FECHAREPORTESLICITUD_V2) != "undefined") {
            this.fechaReporteLicitudActualizado_v2 = resp.FECHAREPORTESLICITUD_V2.numero;
        }
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.depositoEnProceso) {
            this.mostrarMensajeError('TRANSACCIÓN EN PROCESO');
            return;
        }
        if (this.grabo) {
            this.mostrarMensajeError('TRANSACCIÓN YA APLICADA.');
            return;
        }
        this.depositoEnProceso = true;
        if (this.estaVacio(this.rqMantenimiento.coperacion)) {
            this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
            this.depositoEnProceso = false;
            return;
        }

        if (this.tran === 25) {
            if (this.estaVacio(this.mcampos.cservicio)) {
                this.mostrarMensajeError('DATOS DEL SERVICIO REQUERIDOS');
                this.depositoEnProceso = false;
                return;
            }
            if (this.estaVacio(this.mcampos.nplanillas)) {
                this.mostrarMensajeError('DATOS DE NÚMERO DE PLANILLA REQUERIDOS');
                this.depositoEnProceso = false;
                return;
            }
        }

        if (!this.formFiltros.valid || this.estaVacio(this.rqMantenimiento.nombrepersonatran)) {
            if (this.tran === 5 && this.mcampos.manejalibreta && this.campolibretaoblig && this.estaVacio(this.rqMantenimiento.numespecie)) {
                this.mostrarMensajeError('NÚMERO DE LIBRETA REQUERIDO');
            } else {
                this.mostrarMensajeError('DATOS DEL DEPOSITANTE REQUERIDOS');
            }
            this.depositoEnProceso = false;
            return;
        }

        if (!this.cheques.validarCheques()) {
            this.depositoEnProceso = false;
            return;
        }

        if (this.tran !== 5) {
            if (!this.billetes.validarBilletes()) {
                this.depositoEnProceso = false;
                return;
            }
        }

        if (this.tran === 5 && this.depositoinicial > this.total) {
            this.mostrarMensajeError('EL VALOR MÍNIMO A DEPOSITAR ES: ' + this.depositoinicial);
            this.depositoEnProceso = false;
            return;
        }
        if (this.tran === 5) {
            if (this.total >= 5000) {
                this.controllavado = true;
            }
        }


        if (!this.estaVacio(this.lineaimp) && !this.estaVacio(this.lineaimporg) && this.lineaimp !== this.lineaimporg) {
            this.rqMantenimiento.lineaimp = this.lineaimp;
        }

        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.monto = this.total;
        this.rqMantenimiento.cpersona = this.mcampos.cpersona;
        this.rqMantenimiento.comentario = this.mcampos.cservicio;
        this.rqMantenimiento.documento = this.mcampos.nplanillas;
        this.rqMantenimiento.montoadicionalsorteo = this.montoadicionalsorteo;
        this.rqMantenimiento.mismoduenio = this.mcampos.mismodepositante;

        if (this.tran === 5) {
            let omitirprocesolibreta = !this.mcampos.manejalibreta;

            if (!this.campolibretaoblig) {
                omitirprocesolibreta = this.estaVacio(this.rqMantenimiento.numespecie);
            }

            if (!omitirprocesolibreta) {
                this.rqMantenimiento.csucursalespecie = this.appService.dtoServicios.mradicacion.csucursal;
                this.rqMantenimiento.cagenciaespecie = this.appService.dtoServicios.mradicacion.cagencia;
                this.rqMantenimiento.ctipoespecie = 'VISLIBAH';
                this.rqMantenimiento.coperacionvista = this.mcampos.coperacionvista;
                this.rqMantenimiento.cmotivos = this.CATALOGO_CON_COSTO.toString();
            }
            this.rqMantenimiento.omitirprocesolibreta = omitirprocesolibreta;
        }

        this.crearDtoMantenimiento();
        super.addMantenimientoPorAlias(this.cheques.alias, this.cheques.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.billetes.alias, this.billetes.getMantenimiento(3));
        if (this.controlBilletesAltaDenominacion(this.controaltadenominacion)) {
            return;
        }
        if (this.controllavado) {
            this.asignarValoresDeposito();
            this.imprimeLicitud = true;
            this.rqMantenimiento.licitudfondos = this.licitudfondos;
            this.rqMantenimiento.valorefectivo = this.lavado.parametros.efectivo.toString();
            this.rqMantenimiento.valorcheque = this.lavado.parametros.cheque.toString();
            this.rqMantenimiento.tipotransaccion = 1;
            if (this.mcampos?.mismodepositante != null && (!this.mcampos.mismodepositante || this.esRepresentanteLicitud)) {
                this.rqMantenimiento.mismoduenio = false;
                this.rqMantenimiento.mdatos.mismoduenio = false;
                this.rqMantenimiento.ccatalogomotivo = 9483;
                this.rqMantenimiento.cdetallemotivo = this.cdetallemotivo ?? '';
            } else {
                this.rqMantenimiento.mismoduenio = true;
                this.rqMantenimiento.mdatos.mismoduenio = true;
            }
        }
        super.grabar({ multiplecommit: false });
    }

    public controlBilletesAltaDenominacion(control: boolean): boolean {
        let controlRetur: boolean = false;
        if (control) {
            if (!this.imprimeAltaDenominacion) {
                this.mostrarMensajeError('IMPRIMA EL REPORTE EL DOCUMENTO DE BILLETES DE ALTA DENOMINACION PARA CONTINUAR');
                this.depositoEnProceso = false;
                controlRetur = true;
            }
            this.rqMantenimiento.isFrmAltaDenominacion = this.isFrmAltaDenominacion;
            if (this.mcampos != null && this.mcampos.mismodepositante != null && !this.mcampos.mismodepositante) {
                this.rqMantenimiento.mismoduenio = false;
            } else {
                this.rqMantenimiento.mismoduenio = true;
            }
        }
        return controlRetur;
    }
    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.depositoEnProceso = false;
        if (resp.cod === 'OK') {
            if (resp.ROLEXCESOEFECTIVO) {
                this.alertService.mostrarAlerta(this.construirComentarios(resp.ROLEXCESOEFECTIVO), true);
            }

            //configuracion para impresion de libreta
            if (this.tran === 5) {
                this.imprimirLibreta(resp);
            }

            let automatico = false;
            if (this.tran === 1 || this.tran === 8 || this.tran === 5 || this.tran == 850) {
                automatico = true;
            }
            this.imprimir.ejecutar(resp, automatico, this.tran === 8 ? true : false);

            if (!this.estaVacio(resp.tieneFormularioAltaDenominacion) && resp.tieneFormularioAltaDenominacion) {
                this.controaltadenominacion = resp.tieneFormularioAltaDenominacion;
                if (!this.controllavado) return;
                this.rqMantenimiento.origendenominacion = this.rqMantenimiento.origen;
                this.rqMantenimiento.destinodenominacion = this.rqMantenimiento.destino;
            }
        }
        if (!this.estaVacio(resp.controaltadenominacion) && resp.controaltadenominacion) {
            this.controaltadenominacion = resp.controaltadenominacion;
            this.isFrmAltaDenominacion = true;
            this.imprimeAltaDenominacion = true;
            if (!this.estaVacio(this.rqMantenimiento.origen) && !this.estaVacio(this.rqMantenimiento.destino)) {
                this.rqMantenimiento.origendenominacion = this.rqMantenimiento.origen;
                this.rqMantenimiento.destinodenominacion = this.rqMantenimiento.destino;
            }
            return;
        }
        if (!this.estaVacio(resp.controllavado) && resp.controllavado) {
            this.controllavado = resp.controllavado;
            this.montoAcumulado = resp.montoAcumulado;
            this.licitudfondos = true;
            if ((!this.estaVacio(resp.esrepresentantelegal) && resp.esrepresentantelegal) || (!this.estaVacio(resp.estutor) && resp.estutor)) {
                this.mcampos.mismodepositante = true;
                this.rqMantenimiento.nombrepersonatran = resp.nombretercerapersona;
                this.rqMantenimiento.mdatos.celltercerapersona = resp.celltercerapersona;
                this.rqMantenimiento.mdatos.actividadeconomicabenef = resp.actividadeconomicabenef;
                this.esRepresentanteLicitud = true;
            }
            if (!this.mcampos.mismodepositante)
                this.rqMantenimiento.nombrepersonatran = resp.nombretercerapersona;
            this.consultarMotivoTransaccion();
        }

        if (resp.cod === 'OK' && this.mcampos.mismodepositante && !this.estaVacio(resp.reportelicitud) && resp.reportelicitud) {
            this.mostrarDialogoLicitud = true;
            this.secuenciaDocumentoLicitud = resp.secuenciaDocumentoLicitud;
            this.mostrarReporte = true;
        }
        if (!this.estaVacio(resp.existedatospersona) && !resp.existedatospersona) {
            this.actualizarDatosTerceraPersona = !this.estaVacio(resp.actualizardatospersona) ? resp.actualizardatospersona : false;
            this.mostrarDialogoCrearTerceraPersona = true;
            return;
        }
        if (!this.estaVacio(resp.existedatospersona) && resp.existedatospersona
            && !this.estaVacio(resp.reportelicitud) && resp.reportelicitud) {
            this.actualizarDatosTerceraPersona = true;
            this.mostrarDialogoLicitud = true;
            this.secuenciaDocumentoLicitud = resp.secuenciaDocumentoLicitud;
            this.rqMantenimiento.mdatos.actividadeconomicabenef = resp.actividadeconomicabenef;
            this.rqMantenimiento.mdatos.celltercerapersona = resp.celltercerapersona;
            this.mostrarReporte = true;
        }
    }
    construirComentarios(lcomentarios) {
        let mensaje = "";
        if (this.estaVacio(lcomentarios)) {
            return mensaje;
        }

        for (const msg of lcomentarios) {
            mensaje = mensaje + '<div class="card">' + msg + "</div>";
        }

        return mensaje;
    }


    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.presentarcarteraoperaciones = false;
        this.montoadicionalsorteo = 0;
        this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
        this.mcampos.manejalibreta = resp.OPERACION.manejalibreta;
        this.mcampos.cpersona = resp.OPERACION.cpersona;
        this.mcampos.cmoneda = resp.OPERACION.cmoneda;
        this.mcampos.npersona = resp.OPERACION.n_persona;
        this.mcampos.tipoidentificacion = resp.OPERACION.tipoidentificacion;
        this.mcampos.identificacion = resp.OPERACION.identificacion;
        this.mcampos.cfirmaduenio = resp.OPERACION.cfirma;
        this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
        this.rqMantenimiento.coperacion = this.mcampos.coperacionvista;
        if (resp.OPERACION.depositoinicial !== undefined) {
            this.lregistros[0].monto = resp.OPERACION.depositoinicial;
            this.total = resp.OPERACION.depositoinicial;
            this.depositoinicial = resp.OPERACION.depositoinicial;
        }
        this.rqMantenimiento.tipoidentipersonatran = null;
        this.rqMantenimiento.identipersonatran = null;
        this.rqMantenimiento.nombrepersonatran = null;
        this.mcampos.mismodepositante = false;
        if (this.tran !== 25) {
            this.encerarConsultaImagenes();
            this.consultarImagenes();
            this.consultarLineaSlip();
        }
        // this.tbldeposito['el'].nativeElement.getElementsByTagName('input')[0].focus();
        // this.numpapeleta.nativeElement.focus();
        this.consultarEmpresaDaquicoorporativo();
        this.validarProducto(resp.OPERACION.cp, resp.OPERACION.ctp);
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        if (this.tran === 26) {
            this.lovOperacionVista.rqConsulta.permitecertificados = '1';
        }
        if (this.tran === 5) {
            // deposito de apertura.
            this.lovOperacionVista.mfiltros.cestatus = 'APR';
        }

        if (this.tran === 850) {
            this.lovOperacionVista.mfiltros.cproducto = 3;
        }
        if (this.tran === 25) {
            this.lovOperacionVista.showDialogEmpresa();
            return;
        }
        this.lovOperacionVista.showDialogPersona();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.presentarcarteraoperaciones = false;
        this.montoadicionalsorteo = 0;
        this.mcampos = reg.registro.mcampos;
        this.mcampos.cpersona = reg.registro.mcampos.cpersona;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.coperacionvista = reg.registro.coperacion;
        this.mcampos.tipoidentificacion = reg.registro.mcampos.tipoidentificacion;
        this.mcampos.manejalibreta = reg.registro.manejalibreta;

        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.coperacion = reg.registro.coperacion;
        if (reg.registro.depositoinicial !== undefined) {
            this.lregistros[0].monto = reg.registro.depositoinicial;
            this.total = reg.registro.depositoinicial;
            this.depositoinicial = reg.registro.depositoinicial;
        }
        this.rqMantenimiento.tipoidentipersonatran = null;
        this.rqMantenimiento.identipersonatran = null;
        this.rqMantenimiento.nombrepersonatran = null;
        this.mcampos.mismodepositante = false;
        if (this.tran !== 25) {
            this.encerarConsultaImagenes();
            this.consultarLineaSlip();
            this.consultarImagenes();
        }
        // this.tbldeposito['el'].nativeElement.getElementsByTagName('input')[0].focus();
        // this.numpapeleta.nativeElement.focus();
        this.consultarEmpresaDaquicoorporativo();
        this.validarProducto(reg.registro.cp, reg.registro.ctp);
    }

    public consultarLineaSlip() {
        if (this.tran !== 8) {
            return;
        }
        this.condiciongironombre = '';
        this.condiciongirocomentario = '';

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'ULT-LIN-SLIP';
        rqConsulta.coperacion = this.mcampos.coperacionvista;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.lineaimporg = resp.lineaimp;
                    this.lineaimp = resp.lineaimp;
                    this.lado = resp.lado;
                },
                error: error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }

    mostrarDetalleCheques(): void {
        if (!this.controllavado) {
            if (!this.controaltadenominacion) {
                this.cheques.mostrarDialogo();
            }
        }

    }


    fijarValorCheques(data: any) {
        this.lregistros[1].monto = data.total;
        this.sumaTotal();
    }

    mostrarDetalleBilletes(): void {
        if (!this.controllavado) {
            if (!this.controaltadenominacion) {
                if (this.validarTransBilleteAltaDenominacion()) {
                    this.billetes.mostrarDialogoFiltro();
                } else {
                    this.billetes.mostrarDialogo();
                }
            }
        }
    }

    fijarValorBilletes(data: any) {
        // this.tbldeposito['el'].nativeElement.getElementsByTagName('input')[0].focus();
        // this.numpapeleta.nativeElement.focus();
    }


    public sumaTotal() {
        this.total = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (!this.estaVacio(item.monto) && !isNaN(item.monto)) {
                    this.total += parseFloat(item.monto);
                }
            }
        }
        this.total = parseFloat(this.total.toFixed(2));
    }


    consultarImagenes() {
        this.encerarConsultaImagenes();
        this.marchivosngstr = [];

        this.addConsultaImagen('cfotoduenio', this.mcampos.cpersona);

        this.addConsultaImagen('cfirmaduenio', this.mcampos.cpersona);

        if (!this.estaVacio(this.metadataImagenes)) {
            this.ejecutarConsultaImagenes();
        }
    }

    public verificaDatos() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            this.mcampos.mismodepositante = false;
            return false;
        }
        if (this.mcampos.mismodepositante && this.mcampos.tipoidentificacion !== 'R') {
            this.rqMantenimiento.tipoidentipersonatran = this.mcampos.tipoidentificacion;
            this.rqMantenimiento.identipersonatran = this.mcampos.identificacion;
            this.rqMantenimiento.nombrepersonatran = this.mcampos.npersona;
            this.rqMantenimiento.cpersonatran = this.mcampos.cpersona;
        } else {
            this.rqMantenimiento.tipoidentipersonatran = 'C';
            this.rqMantenimiento.identipersonatran = null;
            this.rqMantenimiento.nombrepersonatran = null;
        }
        return true;
    }

    descargarReporteLavado(): void {
        let ftrabajo = Number(this.appService.dtoServicios.mradicacion.ftrabajo);

        if (ftrabajo < this.fechaReporteLicitudActualizado) {
            this.lavado.nombreReporteJasper = '5/licitud_fondos.jasper';
        } else if (ftrabajo < this.fechaReporteLicitudActualizado_v2) {
            this.lavado.nombreReporteJasper = '5/licitud_fondos_v2.jasper';
        } else {
            this.lavado.nombreReporteJasper = '5/licitud_fondos_v3.jasper';
        }

        this.lavado.nombreArchivo = 'LICITUD_FONDOS-' + this.mcampos.identificacion;
        // Agregar parametros
        this.lavado.parametros.secdocumento = Number(this.secuenciaDocumentoLicitud ?? 0);
        this.lavado.parametros.coperacion = this.lovOperacionVista.mcampos.coperacionvista;
        this.lavado.parametros.ccompania = this.appService.dtoServicios.mradicacion.ccompania.toString();
        this.lavado.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
        this.lavado.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal.toString();
        this.lavado.parametros.efectivo = this.rqMantenimiento.valorefectivo ?? '0';
        this.lavado.parametros.cheque = this.rqMantenimiento.valorcheque ?? '0';
        this.lavado.parametros.origenFondos = this.rqMantenimiento.origen;
        this.lavado.parametros.destinoFondos = this.rqMantenimiento.destino;
        //Datos tercera persona
        this.lavado.parametros.actividadeconomicabenef = this.rqMantenimiento.mdatos.actividadeconomicabenef;
        this.lavado.parametros.celltercerapersona = this.rqMantenimiento.mdatos.celltercerapersona;
        this.lavado.parametros.cdetallemotivo = this.cdetallemotivo;

        this.lavado.parametros.identipersonatran = '';
        this.lavado.parametros.nombrepersonatran = '';
        if (this.mcampos != null && this.mcampos.mismodepositante != null && (!this.mcampos.mismodepositante || this.esRepresentanteLicitud)) {
            this.lavado.parametros.identipersonatran = this.rqMantenimiento.identipersonatran;
            this.lavado.parametros.nombrepersonatran = this.rqMantenimiento.nombrepersonatran;

        }
        //this.imprimeLicitud = true;
        //this.cerrarDialogoLicitud = true;
        this.mostrarDialogoLicitud = false;
        this.lavado.generaReporteCore();
    }

    descargarReporteAltaDenominacion(): void {
        this.altadenominacion.nombreReporteJasper = '4/formulario_billetes_altadenominacion.jasper';
        this.altadenominacion.nombreArchivo = 'FORMULARIO_BILLETES_ALTA_DENOMINACION';

        // Agregar parametros
        this.altadenominacion.parametros.coperacion = this.lovOperacionVista.mcampos.coperacionvista;
        this.altadenominacion.parametros.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal.toString(); // Nombre de la sucursal
        this.altadenominacion.parametros.ccompania = this.appService.dtoServicios.mradicacion.ccompania.toString();
        this.altadenominacion.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
        this.altadenominacion.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal.toString();

        if (this.billetes.lregistros != null && this.billetes) {
            this.altadenominacion.parametros.efectivo = this.obtenerMontoAltaDenominacion(this.billetes.lregistros);
        }
        this.altadenominacion.parametros.origenFondos = this.rqMantenimiento.origendenominacion;
        this.altadenominacion.parametros.destinoFondos = this.rqMantenimiento.destinodenominacion;
        this.altadenominacion.parametros.ldenominaciones = this.obtenerDenominacion(this.billetes.lregistros);
        this.altadenominacion.parametros.identipersonatran = '';
        this.altadenominacion.parametros.nombrepersonatran = '';
        if (this.mcampos != null && this.mcampos.mismodepositante != null && !this.mcampos.mismodepositante) {
            this.altadenominacion.parametros.identipersonatran = this.rqMantenimiento.identipersonatran;
            this.altadenominacion.parametros.nombrepersonatran = this.rqMantenimiento.nombrepersonatran;
        }
        this.imprimeAltaDenominacion = true;
        this.altadenominacion.generaReporteCore();
    }

    obtenerDenominacion(lDenominacion: any): any {
        if (lDenominacion == null) {
            return [];
        }
        if (!Array.isArray(lDenominacion)) {
            return [];
        }

        const DENOMINACIONES_PERMITIDAS = [12, 13];

        return lDenominacion.filter(dato => {
            // Verificamos que el item tenga la propiedad cdenominacion
            if (typeof dato?.cdenominacion !== 'number') {
                return false;
            }

            // Comprobamos si está en las denominaciones permitidas
            return DENOMINACIONES_PERMITIDAS.includes(dato.cdenominacion);
        });
    }

    obtenerMontoAltaDenominacion(lbilletesAltDenominacion: any) {
        if (lbilletesAltDenominacion == null) {
            return 0;
        }
        if (!Array.isArray(lbilletesAltDenominacion)) {
            return 0;
        }
        //cdenominacion: valor de la denominacion
        const equivalencias = { 13: 100, 12: 50 };

        const sumaTotal = lbilletesAltDenominacion.filter(item => item && typeof item === "object" && "cdenominacion" in item)
            .map(item => {
                const cdenominacion = item.cdenominacion;
                return equivalencias[cdenominacion] || 0; // Si no hay equivalencia se suma 0
            })
            .reduce((suma, valor) => suma + valor, 0);

        return sumaTotal.toString();
    }

    verificarEmpresaDaquicoorporativo(identificacion: string, lempresas: any) {
        if (lempresas && lempresas.length > 0) {
            const empresaEncontrada = lempresas.find(item => item.IDENTIFICACION === identificacion);

            if (empresaEncontrada) {
                this.confirmar();
            }
        }
    }

    consultarParametro() {
        const mfiltroparametros = {};
        mfiltroparametros['pk.codigo'] = this.parametroAlerta;
        const consultaParam = super.crearConsulta('TvisParametros', 'N', 't.pk', mfiltroparametros, null);
        this.addConsultaPorAlias('MOSTRARDIALOGODAQUICORP', consultaParam);

        const mfiltroparametrosmensaje = {};
        mfiltroparametrosmensaje['pk.codigo'] = this.parametroMensaje;
        const consultaParamMensaje = super.crearConsulta('TvisParametros', 'N', 't.pk', mfiltroparametrosmensaje, null);
        this.addConsultaPorAlias('MENSAJEDIALOGODAQUICORP', consultaParamMensaje);

        const mfiltrosFechaLicitud = { 'pk.codigo': 'FECHA_LICITUD_ACTUALIZACION' };
        const consultaFechaLicitud = super.crearConsulta('TgenParametros', 'N', 't.pk', null, null, mfiltrosFechaLicitud);
        this.addConsultaPorAlias('FECHAREPORTESLICITUD', consultaFechaLicitud);

        const mfiltrosFechaLicitud_v2 = { 'pk.codigo': 'FECHA_LICITUD_ACTUALIZACION_V2' };
        const consultaFechaLicitud_v2 = super.crearConsulta('TgenParametros', 'N', 't.pk', null, null, mfiltrosFechaLicitud_v2);
        this.addConsultaPorAlias('FECHAREPORTESLICITUD_V2', consultaFechaLicitud_v2);

        super.consultar();
    }

    consultarMotivoTransaccion(): any {
        this.encerarConsultaCatalogos();
        const consultaMotivos = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9483, activo: true });
        consultaMotivos.cantidad = 20;
        this.addConsultaCatalogos('MOTIVOSTRANSACCION', consultaMotivos, this.lmotivotransaccion, super.llenaListaCatalogo, 'pk.cdetalle');
        this.ejecutarConsultaCatalogos();
    }

    obtenerValorParametro(resp: any) {
        if (!this.estaVacio(resp)) {
            if (!this.estaVacio(resp.numero)) {
                const valor: number = resp.numero;
                if (valor === 1) {
                    this.mostrarDialogoDaquicorp = true;
                } else {
                    this.mostrarDialogoDaquicorp = false;
                }
            }

        }
    }

    obtenerMensajeDialogo(resp: any) {
        if (!this.estaVacio(resp)) {
            if (!this.estaVacio(resp.texto)) {
                this.mensajeDialogo = resp.texto;
            } else {
                this.mensajeDialogo = "";
            }
        }
    }

    consultarEmpresaDaquicoorporativo() {
        if (this.tran === 1 || this.tran === 8) {
            if (!this.mostrarDialogoDaquicorp) {
                return;
            }
            const rqConsulta: any = new Object();
            rqConsulta.CODIGOCONSULTA = 'CONSULTADAQUICOORPORATIVOV2';
            rqConsulta.cmoduloservicio = 15;
            this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
                .subscribe({
                    next: resp => {
                        this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false });
                        if (resp.cod !== 'OK') {
                            this.limpiarMensajes();
                            return;
                        }
                        this.verificarEmpresaDaquicoorporativo(this.mcampos.identificacion, resp.ldatos);
                    },
                    error: error => {
                        this.appService.dtoServicios.manejoError(this.tabid, error);
                    }
                });
        }
    }

    confirmar() {
        this.confirmationService.confirm({
            message: this.mensajeDialogo,
            header: 'Aviso',
            icon: 'pi pi-check-circle',
            acceptLabel: 'Aceptar',  // Cambiar el texto del botón de aceptar a "Confirmar"
            rejectVisible: false,      // Ocultar el botón de rechazo
            accept: () => {
            },
            reject: () => {
            }
        });
    }

    controlEspacio(event: KeyboardEvent) {
        if (event.key === ' ') {
            event.preventDefault();
        }
    }

    verificarEspaciosNombre(value: string): void {
        const trimmedValue = value.trim();
        this.rqMantenimiento.nombrepersonatran = trimmedValue;
    }

    public validarTransBilleteAltaDenominacion(): boolean {
        if (this.mod === this.MODULO_VISTA
            && (this.tran === this.DEPOSITO_SIN_LIBRETA
                || this.tran === this.DEPOSITO_CON_LIBRETA
                || this.tran === this.DEPOSITO_APERTURA
                || this.tran === this.DEPOSITO_CUENTA_RECOLECTORA
                || this.tran === this.DEPOSITO_CERTIFICADO_DE_APORTACION
                || this.tran === this.DEPOSITO_COMPLETAR_CERTIFICADO_DE_APORTACION)) {
            return true;
        }
        return false;
    }

    public imprimirLibreta(resp: any) {
        if (!this.estaVacio(resp.textoimpresion)) {
            this.textoimpresion = resp.textoimpresion;
            this.imprimir.imprimircabecera = true;
            //this.ejecutarimrpesion();
        }
    }

    public ejecutarimrpesion() {
        this.impresionService.imprimirTextoPlano(this.textoimpresion, this.appService.dtoServicios.mradicacion.host_imp_slip);
    }

    public ejecutarreimrpesion(event: any) {
        if (event.reg) {
            this.ejecutarimrpesion();
        }
    }

    consultarOperacionCartera() {
        if (this.estaVacio(this.mcampos.identificacion)) {
            return this.mostrarMensajeError('NÚMERO DE IDENTIFICACIÓN DEL DEPOSITANTE REQUERIDO');
        }

        this.loperacioncartera = [];
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CONSULTASALDOSCLIENTE';
        rqConsulta.identificacion = this.mcampos.identificacion;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: (resp) => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false });
                    if (resp.cod !== 'OK') {
                        this.limpiarMensajes();
                        return;
                    }
                    this.presentarcarteraoperaciones = true;
                    this.loperacioncartera = resp.LOPERACIONES;
                },
                error: error => {
                    this.presentarcarteraoperaciones = false;
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }

    public validarProducto(cproducto: any, ctipoproducto) {
        this.campolibretaoblig = true;
        if (cproducto === 3 && ctipoproducto === 1) {
            this.campolibretaoblig = false;
        }
    }

    public asignarValoresDeposito() {
        if (this.lregistros != null && this.lregistros[0] != null && this.lregistros[0].monto != null) {
            this.efectivo = this.lregistros[0].monto;
        }

        if (this.lregistros != null && this.lregistros[1] != null && this.lregistros[1].monto != null) {
            this.cheque = this.lregistros[1].monto;
        }
        if (this.cheque > 0) {
            this.montoAcumulado = parseFloat((this.montoAcumulado - this.cheque).toFixed(2));
        }

        if (this.esdepositoinicial) {
            this.lavado.parametros.efectivo = (this.montoAcumulado > 0) ? this.montoAcumulado.toString() : this.efectivo.toString();
        } else {
            this.lavado.parametros.efectivo = (this.montoAcumulado).toString();
        }

        this.lavado.parametros.cheque = this.cheque.toString();

        if (this.mcampos != null && !this.mcampos.mismodepositante && this.controllavado) {
            this.lavado.parametros.efectivo = this.efectivo.toString();
        }
    }

    recibirDataPersona(data: any) {
        this.rqMantenimiento.tipoidentipersonatran = data.tipoIdentificacion;
        this.rqMantenimiento.identipersonatran = data.identificacion;
        this.rqMantenimiento.nombrepersonatran = data.nombre;

        setTimeout(() => {
            this.mostrarDialogoCrearTerceraPersona = false;
            if (this.actualizarDatosTerceraPersona) {
                this.mostrarMensajeInfo("ACTUALIZACIÓN DE INFORMACIÓN EXITOSA");
            } else {
                this.mostrarMensajeInfo("CREACIÓN DE TERCERA PERSONA EXITOSA");
            }
        }, 800);
    }
}
