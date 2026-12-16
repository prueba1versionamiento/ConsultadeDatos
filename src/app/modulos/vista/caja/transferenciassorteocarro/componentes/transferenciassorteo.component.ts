import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovOperacionVistaComponent } from '../../../lov/operacion/componentes/lov.operacionVista.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CarouselModule } from 'primeng/carousel';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-transferencias-sorteo',
    templateUrl: 'transferenciassorteo.html',
    styles: [`
        :host ::ng-deep .p-select.p-component 
        {
            width: 30% !important;
        }
        .form {
            width: 100%
        }
    `],
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, LovOperacionVistaComponent, CarouselModule, JasperModule]
})
export class TransferenciasSorteoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovOperacionVistaComponent, { static: false })
    private lovOperacionVista: LovOperacionVistaComponent;

    @ViewChild('reporte', { static: false })
    public jasper: JasperComponent;

    @ViewChild('boletos', { static: false })
    public jasperboleto: JasperComponent;

    @ViewChild('lavado', { static: false })
    public lavado: JasperComponent;

    @ViewChild('monto', { static: false })
    public monto: ElementRef;

    private parametrossorteo = ""

    public lfirmantes = [];

    public lValorTransferencia = [];
    public lValorTransferenciaDisponibles = [];

    public condiciongironombre: string;

    public condiciongirocomentario: string;

    public mostrarDialogoCondicionesGiro = false;

    private lovdebito = true;

    private lovcredito = false;

    public mensaje = '';

    public controllavado = false;
    public montoAcumulado = 0;
    public imprimeLicitud = false;
    public licitudfondos = false;

    //proceso bolestos
    public lBoletos = [];
    public lBoletosAux = [];
    public isBoletosPermitidos = true;
    public montoOriginalBoletos = 0;
    public numDepositoBoletos = 0;
    public total = 0;
    public lValoresParam = [];
    public montosDisponibles: number[] = [];


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'AbstractDto', 'TRANSFERENCIA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.optlock = 0;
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

    // Inicia CONSULTA *********************
    consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'RUBROSTRANSACCION';
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
        this.addConsulta(consulta);
        return consulta;
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const mfiltroparametrosReporteTodo = {
            't.pk.codigo =': "'SORTEO-CARROS-VALORES'"
        };
        const consultaParamSorteo = super.crearConsulta('TvisParametros', 'N', 't.pk', null, mfiltroparametrosReporteTodo);
        this.addConsultaPorAlias('PARAMSORTEOCASAS', consultaParamSorteo);

        super.consultar();
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod == 'OK') {

            if (typeof (resp.PARAMSORTEOCASAS) != "undefined") {
                this.parametrossorteo = resp.PARAMSORTEOCASAS.texto != null ? resp.PARAMSORTEOCASAS.texto : "";
                this.validarmontodefinido(false);
            }
        }
    }

    validarmontodefinido(validarMonto) {
        this.lValorTransferencia = [];
        let montovalidado = false;
        /*  var montoDeposito = '';
          let sorteoValores = this.parametrossorteo;
          let valorBoletos = sorteoValores.split(";");
          valorBoletos.forEach(dato => {
              let datoAux = dato.split("-");
              if (datoAux.length >= 2) {
                  this.lValorTransferencia.push({ valor: datoAux[0], boleto: datoAux[1], numdeposito: datoAux[2] });
                  montoDeposito = montoDeposito + ',' + datoAux[0];
                  if (validarMonto) {
                      let montoparametro = parseFloat(datoAux[0]);
                      if (this.total.toFixed(2) == montoparametro.toFixed(2)) {
                          this.rqMantenimiento.datossorteo = dato;
                          montovalidado = true;
                      }
                  }
              }
          });*/


        let paramSorteo = this.parametrossorteo;
        var montoDeposito = '';
        this.lValoresParam = [];
        let lisParametros = paramSorteo.split(";");
        lisParametros.forEach(data => {
            let dataParam = data.split("-");
            if (dataParam.length >= 2) {
                this.lValorTransferencia.push(dataParam[0]);
                this.lValoresParam.push({ valor: dataParam[0], boleto: dataParam[1], numdeposito: dataParam[2] });
                montoDeposito = montoDeposito + ',' + dataParam[0];
                let montoparametro = parseFloat(dataParam[0]);
                if (parseFloat(this.rqMantenimiento.monto).toFixed(2) == montoparametro.toFixed(2)) {
                    this.rqMantenimiento.datossorteo = data;
                    montovalidado = true;
                }
            }
        });

        if (validarMonto && !montovalidado) {
            if (this.lValorTransferencia.length >= 0) {
                this.mostrarMensajeWarn('RECORDAR: Montos de depósito  habilitados ' + montoDeposito);
            }
        } else {
            return true;
        }
        if (this.lValorTransferencia.length >= 0 && !validarMonto) {
            this.mostrarMensajeWarn('RECORDAR: Montos de depósito  habilitados ' + montoDeposito);
        }
        return false;
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {

        if (!this.validarmontodefinido(true)) {
            return;
        }


        if (!this.validarDenominacionDeposito()) {
            this.mostrarMensajeError(`LA PERSONA CON IDENTIFICACIÓN ${this.mcampos.identificacion !== undefined ? this.mcampos.identificacion : ''} SOLO PUEDE DEPOSITAR ${this.montosDisponibles.reduce((acum, monto) => acum += `$${monto} `, "")}, PARA ESTE SORTEO`);
            return;
        }

        if (this.rqMantenimiento.monto === undefined || this.rqMantenimiento.monto <= 0) {
            this.mostrarMensajeError('MONTO DE LA TRANSFERENCIA DEBE SER MAYOR A CERO');
            return;
        }
        if (this.rqMantenimiento.coperaciondebito === undefined) {
            this.mostrarMensajeError('NÚMERO DE OPERACIÓN DÉBITO REQUERIDA');
            return;
        }
        if (this.rqMantenimiento.coperacioncredito === undefined) {
            this.mostrarMensajeError('NÚMERO DE OPERACIÓN CRÉDITO REQUERIDA');
            return;
        }
        if (this.rqMantenimiento.coperaciondebito === this.rqMantenimiento.coperacioncredito) {
            this.mostrarMensajeError('TRANSFERENCIAS A LA MISMA OPERACIÓN NO PERMITIDA');
            return;
        }

        if (this.mcampos.cpersonadebito !== this.mcampos.cpersonacredito) {
            this.mostrarMensajeError('TRANSFERENCIA A DIFERENTE PERSONA NO PERMITIDA');
            return;
        }

        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.documento = this.rqMantenimiento.coperacioncredito;
        this.rqMantenimiento.numboletos = this.lBoletosAux;
        this.rqMantenimiento.nombrepersona = this.mcampos.npersonadebito;
        this.rqMantenimiento.cpersona = this.mcampos.cpersonadebito;
        this.rqMantenimiento.coperacionsorteo = this.rqMantenimiento.coperacioncredito;
        this.rqMantenimiento.coperacionvista = this.rqMantenimiento.coperacionsorteo;
        if (!this.estaVacio(this.mcampos.fvalor)) {
            this.rqMantenimiento.fvalor = this.fechaToInteger(this.mcampos.fvalor);
        }
        this.crearDtoMantenimiento();
        if (this.controllavado) {
            if (!this.imprimeLicitud) {
                this.mostrarMensajeError("IMPRIMA LA LICITUD DE FONDOS PARA CONTINUAR");
                return;
            }
            if (!this.licitudfondos) {
                this.mostrarMensajeError("SELECCIONE EL CAMPO FORMULARIO LLENO");
                return;
            }
            this.rqMantenimiento.cpersona = this.mcampos.cpersonacredito
            this.rqMantenimiento.licitudfondos = this.licitudfondos;
            this.rqMantenimiento.valorefectivo = this.lavado.parametros.efectivo.toString();
            this.rqMantenimiento.valorcheque = this.lavado.parametros.cheque.toString();
            this.rqMantenimiento.tipotransaccion = 1;
            if (this.mcampos != null && this.mcampos.mismodepositante != null && !this.mcampos.mismodepositante) {
                this.rqMantenimiento.mismoduenio = false;
            } else {
                this.rqMantenimiento.mismoduenio = true;
            }
        }
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        if (this.formFiltros.valid) {
            return super.validaGrabar();
        } else {
            this.mostrarMensajeError('DATOS DEL SOCIO REQUERIDO O LONGITUD DE BOLETOS INCORRECTO');
            return false;
        }
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            this.mensaje = resp.mensaje;
        }

        if (!this.estaVacio(resp.controllavado) && resp.controllavado) {
            this.controllavado = resp.controllavado;
            this.montoAcumulado = resp.montoAcumulado;

        }
    }

    public consultarDatosOperacionDebito() {
        this.mcampos.npersonadebito = null;
        this.mcampos.cpersonadebito = null;
        this.mcampos.cmonedadebito = null;

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'OPERACIONVISTACAJA';
        rqConsulta.coperacion = this.mcampos.coperacionvista;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                if (resp.cod !== 'OK') {
                    return;
                }
                this.mcampos.npersonadebito = resp.OPERACION.n_persona;
                this.mcampos.cpersonadebito = resp.OPERACION.cpersona;
                this.mcampos.cmonedadebito = resp.OPERACION.cmoneda;

                this.rqMantenimiento.cmonedadebito = resp.OPERACION.cmoneda;
                this.rqMantenimiento.coperaciondebito = this.mcampos.coperacionvista;
                this.consultarFirmantes();
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
            });
    }

    public consultarDatosOperacionCredito() {
        this.mcampos.npersonadebito = null;
        this.mcampos.cpersonadebito = null;
        this.mcampos.cmonedadebito = null;

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'OPERACIONVISTACAJA';
        rqConsulta.coperacion = this.mcampos.coperacionvista;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                if (resp.cod !== 'OK') {
                    return;
                }
                this.mcampos.npersonacredito = resp.OPERACION.n_persona;
                this.mcampos.cpersonacredito = resp.OPERACION.cpersona;
                this.mcampos.cmonedacredito = resp.OPERACION.cmoneda;

                this.rqMantenimiento.cmonedacredito = resp.OPERACION.cmoneda;
                this.rqMantenimiento.coperacioncredito = this.mcampos.coperacionvista;
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
            });
    }

    public consultarFirmantes() {
        this.lfirmantes = [];
        this.condiciongironombre = '';
        this.condiciongirocomentario = '';

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CONDICIONES-GIRO-VISTA';
        rqConsulta.coperacion = this.mcampos.coperacionvistadebito;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                if (resp.cod !== 'OK') {
                    return;
                }
                this.lfirmantes = resp.LFIRMANTES;
                this.condiciongironombre = resp.cgnombre;
                this.condiciongirocomentario = resp.cgcomentario;
                this.consultarImagenes();
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
            });
    }

    private fijarTipo(esdebito: boolean) {
        if (esdebito) {
            this.lovdebito = true;
            this.lovcredito = false;
        } else {
            this.lovdebito = false;
            this.lovcredito = true;
        }

    }

    /**Muestra lov de personas */
    mostrarLovPersonasDebito(): void {
        this.fijarTipo(true);
        this.lovPersonas.showDialog();
    }

    mostrarLovPersonasCredito(): void {
        this.fijarTipo(false);
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any, type: string): void {
        if (reg.registro !== undefined) {
            if (this.lovdebito) {
                this.mcampos.cpersonadebito = reg.registro.cpersona;
                this.mcampos.npersonadebito = reg.registro.nombre;
                this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersonadebito;
                this.lovOperacionVista.mfiltros.cproducto = 1;
                this.mostrarLovOperacionVistaDebito();
            } else {
                this.mcampos.cpersonacredito = reg.registro.cpersona;
                this.mcampos.npersonacredito = reg.registro.nombre;
                this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersonacredito;
                this.lovOperacionVista.mfiltros.cproducto = 3;
                this.mostrarLovOperacionVistaCredito();
            }
            this.mcampos.csocio = reg.registro.csocio;
            this.mcampos.identificacion = reg.registro.identificacion;
        }
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVistaDebito(): void {
        this.fijarTipo(true);
        if (this.mcampos.cpersonadebito === undefined) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersonadebito;
        if (this.tran === 1005) {
            this.lovOperacionVista.rqConsulta.permitedebitoscreditos = '1';
        }
        this.lovOperacionVista.consultar();
        this.lovOperacionVista.showDialog();
        this.consultaValidacionPersonaBoletos();
    }

    mostrarLovOperacionVistaCredito(): void {
        this.fijarTipo(false);
        if (this.mcampos.cpersonacredito === undefined) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersonacredito;

        if (this.tran === 1005) {
            this.lovOperacionVista.rqConsulta.permitecertificadosaportacion = '1';
        }
        this.lovOperacionVista.consultar();
        this.lovOperacionVista.showDialog();
        this.consultaValidacionPersonaBoletos();
    }


    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        if (this.lovdebito) {
            this.mcampos.cmonedadebito = reg.registro.cmoneda;
            this.mcampos.coperacionvistadebito = reg.registro.coperacion;
            this.rqMantenimiento.cmonedadebito = reg.registro.cmoneda;
            this.rqMantenimiento.coperaciondebito = reg.registro.coperacion;
            this.mcampos.cpersona = reg.registro.mcampos.cpersona;
            this.consultarFirmantes();
        } else {
            this.mcampos.cmonedacredito = reg.registro.cmoneda;
            this.mcampos.coperacionvistacredito = reg.registro.coperacion;
            this.rqMantenimiento.cmonedacredito = reg.registro.cmoneda;
            this.rqMantenimiento.coperacioncredito = reg.registro.coperacion;
            //this.monto.nativeElement.focus();
        }

    }

    consultarImagenes() {
        this.encerarConsultaImagenes();
        this.marchivosngstr = [];

        this.addConsultaImagen('cfotoduenio', this.mcampos.cpersona);

        for (const i in this.lfirmantes) {
            if (this.lfirmantes.hasOwnProperty(i)) {
                const item = this.lfirmantes[i];
                this.addConsultaImagen('cfoto' + item.cpersona, item.cpersona);
                this.addConsultaImagen('cfirma' + item.cpersona, item.cpersona);
            }
        }
        this.ejecutarConsultaImagenes();
    }

    /**
   * ObtenerNumBoletos
   */
    public obtenerNumBoletoEspecie() {
        this.lBoletosAux = [];
        if (this.lBoletos.length !== 0) {
            this.lBoletosAux = this.lBoletos.map(dato => {
                if (dato.numboleto.length !== 0 ? dato.numboleto !== "" : false) {
                    var numBoleto = dato.numboleto.trim();
                    return numBoleto;
                }
            });
            this.lBoletosAux = this.lBoletosAux.filter(dato => {
                return dato !== undefined && dato !== '';
            });
        }
    }

    /**
    * VerificarBoletosMonto
    */
    public verificarBoletosMonto() {
        var esCorrecto = false;
        this.lValoresParam.forEach(dato => {
            if (this.total == Number(dato.valor)) {
                if (this.lBoletosAux.length === Number(dato.boleto)) {
                    esCorrecto = true;
                }
            }
        });
        return esCorrecto;
    }
    /**
    * ValidarDenominacionDeposito
    */
    public validarDenominacionDeposito() {
        var esCorrecto = false;
        /*
        if (this.montoOriginalBoletos !== 0) {
            if (this.total === this.montoOriginalBoletos) {
                esCorrecto = true;
            }
        } else if (this.montoOriginalBoletos == 0) {
            esCorrecto = true;
        }
        */

        if (this.montosDisponibles.includes(this.total)) {
            esCorrecto = true;
        } else if (this.montoOriginalBoletos == 0) {
            esCorrecto = true;
        }

        return esCorrecto;
    }

    public sumaTotal() {
        this.total = 0;
        this.total = parseFloat(this.rqMantenimiento.monto);
        this.lBoletos = [];
        this.lValoresParam.forEach(dato => {
            if (dato.valor == this.total) {
                for (let index = 0; index < dato.boleto; index++) {
                    this.lBoletos.push({ numboleto: '', numespecie: '' });
                }
            }
        });
    }

    public consultaValidacionPersonaBoletos() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'PER-BOL-SOR-CARRO';
        rqConsulta.monto = this.total;
        rqConsulta.cpersona = this.mcampos.cpersonadebito;


        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        this.isBoletosPermitidos = false;
                        return;
                    }
                    if (resp.codigo !== 'OK') {
                        this.isBoletosPermitidos = false;
                        this.mostrarMensajeError(resp.mensaje);
                    }
                    this.montoOriginalBoletos = resp.montodep;
                    this.montosDisponibles = [...resp.montosdisponibles];
                    this.lValorTransferenciaDisponibles = [...resp.montosdisponibles];
                },
                error => {
                    this.isBoletosPermitidos = false;
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    /*public descargarReporte(): void {
        this.jasper.nombreReporteJasper = '5/transf_interna_indv.jasper';
        this.jasper.nombreArchivo = 'REPORTE-TRANSFERECIAS_INTERNAS';

        this.jasper.parametros.nreporte = this.titulo;
        this.jasper.parametros.mensaje = this.mensaje;
        this.jasper.parametros.debito = 1;
        this.jasper.generaReporteCore();
    }*/
    public descargarReporte(): void {
        this.jasper.nombreReporteJasper = '5/solicitud_transferencia.jasper';
        this.jasper.nombreArchivo = 'SOLICITUD-TRANSFERECIAS_INTERNAS';

        this.jasper.parametros.nreporte = this.titulo;
        this.jasper.parametros.mensaje = this.mensaje;
        this.jasper.parametros.debito = 1;
        this.jasper.parametros.IDTRANSACCION = this.mensaje;
        this.jasper.parametros.FUNCIONARIO = this.appService.dtoServicios.mradicacion.np;
        this.jasper.parametros.APELLIDONOMBRE_O = this.mcampos.npersonacredito;
        this.jasper.parametros.IDENTIFICACION_O = this.mcampos.identificacion;
        this.jasper.parametros.NUMEROSOCIO_O = (this.mcampos.csocio).toString();
        this.jasper.parametros.MOTIVO = this.rqMantenimiento.comentario;
        this.jasper.parametros.CUENTA_O = this.rqMantenimiento.coperaciondebito;
        this.jasper.parametros.VALOR = this.rqMantenimiento.monto.toString();
        this.jasper.parametros.APELLIDONOMBRE_B = this.mcampos.npersonacredito;
        this.jasper.parametros.IDENTIFICACION_B = this.mcampos.identificacion;
        this.jasper.parametros.CUENTA_B = this.rqMantenimiento.coperacioncredito;
        this.jasper.parametros.FECHASOLICITUD = this.fechaToInteger(new Date());
        this.jasper.parametros.SUCURSALOPE = this.appService.dtoServicios.mradicacion.csucursal;

        this.jasper.generaReporteCore();
    }

    descargarReporteLavado(): void {
        this.lavado.nombreReporteJasper = '5/licitud_fondos.jasper';
        this.lavado.nombreArchivo = 'LICITUD_FONDOS';

        // Agregar parametros
        this.lavado.parametros.coperacion = this.mcampos.coperacionvistacredito;
        this.lavado.parametros.ccompania = this.appService.dtoServicios.mradicacion.ccompania.toString();
        this.lavado.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
        this.lavado.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal.toString();

        this.lavado.parametros.origenFondos = this.rqMantenimiento.origen
        this.lavado.parametros.destinoFondos = this.rqMantenimiento.destino
        this.lavado.parametros.efectivo = (this.montoAcumulado).toString();
        this.lavado.parametros.cheque = "0";

        this.lavado.parametros.identipersonatran = '';
        this.lavado.parametros.nombrepersonatran = '';
        this.imprimeLicitud = true;
        this.lavado.generaReporteCore();


    }


    descargarReporteBoletos(): void {
        this.jasperboleto.nombreReporteJasper = '5/documentocupon.jasper';
        this.jasperboleto.nombreArchivo = 'CUPON SORTEO' + this.rqMantenimiento.coperaciondebito;
        // Agregar parametros
        this.jasperboleto.parametros.mensajedep = this.mensaje;
        this.jasperboleto.parametros.cmoduloorigen = this.mod;
        this.jasperboleto.generaReporteCore();
    }
}
