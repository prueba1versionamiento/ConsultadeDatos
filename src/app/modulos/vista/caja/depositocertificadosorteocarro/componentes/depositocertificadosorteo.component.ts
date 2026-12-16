import { ChequesLocalesComponent } from './../../../../caja/cheques/componentes/cheques.component';
import { AltaDenominacionComponent } from './../../../../caja/altadenominacion/componentes/altaDenominacion.component';


import { ImprimirComponent } from '../../../../../util/componentes/imprimircaja/componentes/imprimir.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ElementRef } from '@angular/core';

import { SelectItem } from 'primeng/api';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { ChequesLocalesModule } from '@cima/modulos/caja/cheques/cheques.module';

export interface valoresParamI {
    valor: number,
    boleto: number,
    numdeposito: number
}

export interface RegSelected<T> {
    registro: T
}

export interface LovOperacionVistaI {
    cmoneda: string;
    manejahuella: null;
    csol: null;
    faper: number;
    producto: string;
    manejalibreta: boolean;
    coperacion: string;
    nombre: string;
    cp: number;
    cpersona: number;
    nsucursal: string;
    tipoproducto: string;
    cmod: number;
    esahorros: boolean;
    estatus: string;
    moneda: string;
    csucursalapertura: number;
    ctp: number;
    idreg: number;
    mcampos: Mcampos;
    depositoinicial?: any
}

export interface Mcampos {
    camposfecha: Object;
    cpersona: number;
    npersona: string;
    tipoidentificacion: string;
    identificacion: string;
    tipopersona: string;
    cmoneda: string;
    coperacionvista: string;
    fapertura: number;
    manejalibreta: boolean;
    manejahuella: null;
    mismodepositante: boolean;
}

@Component({
    selector: 'app-deposito-certificado-sorteo',
    templateUrl: 'depositocertificadosorteo.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, ImprimirComponent, JasperModule, AltaDenominacionComponent, ChequesLocalesModule]
})
export class DepositoCertificadoSorteoComponent extends BaseComponent implements OnInit {

    @ViewChild(LovOperVistaComponent, { static: true })
    private lovOperacionVista: LovOperVistaComponent;

    @ViewChild(ImprimirComponent, { static: false })
    private imprimir: ImprimirComponent;

    @ViewChild(ChequesLocalesComponent, { static: false })
    private cheques: ChequesLocalesComponent;

    @ViewChild(AltaDenominacionComponent, { static: false })
    private billetes: AltaDenominacionComponent;

    private parametrossorteo = ""

    @ViewChild('lavado', { static: false })
    public lavado: JasperComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('tbldeposito', { static: false }) tbldeposito: ElementRef;

    @ViewChild('numpapeleta', { static: false }) numpapeleta: ElementRef;

    public ltipoidentificacion: SelectItem[] = [{ label: '...', value: null }];
    public lValoresParam: valoresParamI[] = [];
    public lBoletos = [];
    public lBoletosAux = [];
    //public lEspeciesAux = [];

    public isBoletosPermitidos = true;
    public montoOriginalBoletos = 0;
    public montosDisponibles: number[] = [];
    public numDepositoBoletos = 0;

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
    public montoAcumulado = 0;

    public licitudfondos = false;

    public imprimeLicitud = false;

    public depositoinicial = 0;

    public efectivo = 0;
    public cheque = 0;

    montoDepositoMsg: string = '';

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'DtoRubro', 'RUBROS', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
        // this.consultar(); // habilitar para rubros dinamicos.
        this.llenarRubros(); // para rubros estaticos.
        if (this.tran === 5) {
            // la transaccion 5 es deposito inicial.
            this.esdepositoinicial = true;
            this.lovOperacionVista.mfiltros.cestatus = 'APR';
        }

        this.ltipoidentificacion = [];
        this.ltipoidentificacion.push({ label: '...', value: null });
        this.ltipoidentificacion.push({ label: 'CÉDULA', value: 'C' });
        this.ltipoidentificacion.push({ label: 'PASAPORTE', value: 'E' });

        this.consultarCatalogos();
    }

    actualizar() {
        super.actualizar();
    }

    private llenarRubros() {
        this.lregistros = [];
        this.lregistros.push({ idreg: 1, rubro: 1, nombre: 'EFECTIVO', monto: null });
        if (this.tran !== 1004) {
            this.lregistros.push({ idreg: 2, rubro: 2, nombre: 'CHEQUES', monto: null });
        }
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

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const mfiltroparametrosReporteTodo = {
            't.pk.codigo =': "'SORTEO-CARROS-VALORES'"
        };
        const consultaParamReporteTodo = super.crearConsulta('TvisParametros', 'N', 't.pk', null, mfiltroparametrosReporteTodo);
        this.addConsultaPorAlias('SORTEOCASASVALORES', consultaParamReporteTodo);


        super.consultar();
    }
    /**Se llama automaticamente luego de ejecutar una consulta.7 */
    public postQuery(resp: any) {
        if (resp.cod == 'OK') {
            if (this.consultaRubros) {
                super.postQueryEntityBean(resp);
            } else if ('VISTA' in resp) {
                this.mcampos.npersona = resp['VISTA'].nombre;
            }

            if ('SORTEOCASASVALORES' in resp) {
                this.parametrossorteo = resp.SORTEOCASASVALORES.texto != null ? resp.SORTEOCASASVALORES.texto : "";
                this.refactValorBoleto();
                this.validarmontodefinido(false);
            }

        }
    }

    refactValorBoleto() {
        this.lValoresParam = [];
        let valorBoletos: string[] = this.parametrossorteo.split(";");
        let montoDeposito: string = '';
        for (const param of valorBoletos) {
            const paramBoleto = param.split("-");
            this.lValoresParam.push({
                valor: Number(paramBoleto[0]),
                boleto: Number(paramBoleto[1]),
                numdeposito: Number(paramBoleto[2])
            });
            montoDeposito = montoDeposito.length > 0 ? montoDeposito + ", " + paramBoleto[0] : paramBoleto[0];
        }
        this.montoDepositoMsg = montoDeposito;
    }

    /**VALIDA EL MONTO */
    validarmontodefinido(validarMonto) {
        let montovalidado = false;

        if (validarMonto) {
            const findParam: number = this.lValoresParam.findIndex(v => v.valor == Number(this.total.toFixed(2)));
            if (findParam !== -1) {
                let datoSorteo: string = Object.values(this.lValoresParam[findParam]).toString();
                this.rqMantenimiento.datossorteo = datoSorteo.replace(new RegExp(',', 'g'), '-');
                montovalidado = true;
            }

            if (!montovalidado) {
                this.mostrarMensajeWarn('RECORDAR: Montos de depósito  habilitados: ' + this.montoDepositoMsg);
            }
        } else {
            if (this.lValoresParam.length > 0) {
                this.mostrarMensajeWarn('RECORDAR: Montos de depósito  habilitados ' + this.montoDepositoMsg);
            }
        }

        return montovalidado;
    }
    // Fin CONSULTA *********************


    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.rqMantenimiento.coperacion)) {
            this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
            return;
        }

        this.obtenerNumBoletoEspecie();
        if (!this.validarmontodefinido(true)) {
            return;
        }



        if (!this.validarDenominacionDeposito()) {
            this.mostrarMensajeError(`LA PERSONA CON IDENTIFICACIÓN ${this.mcampos.identificacion !== undefined ? this.mcampos.identificacion : ''} SOLO PUEDE DEPOSITAR ${this.montosDisponibles.reduce((acum, monto) => acum += `$${monto} `, "")}, PARA ESTE SORTEO`);
            return;
        }

        if (this.tran === 25) {
            if (this.estaVacio(this.mcampos.cservicio)) {
                this.mostrarMensajeError('DATOS DEL SERVICIO REQUERIDOS');
                return;
            }
            if (this.estaVacio(this.mcampos.nplanillas)) {
                this.mostrarMensajeError('DATOS DE NÚMERO DE PLANILLA REQUERIDOS');
                return;
            }
        }

        if (!this.formFiltros.valid || this.estaVacio(this.rqMantenimiento.nombrepersonatran)) {
            this.mostrarMensajeError('DATOS DEL DEPOSITANTE REQUERIDOS O LONGITUD DE BOLETOS INCORRECTO');
            return;
        }

        if (!this.cheques.validarCheques()) {
            return;
        }

        if (this.tran != 5) {
            if (!this.billetes.validarBilletes()) {
                return;
            }
        }

        if (this.tran === 5 && this.depositoinicial > this.total) {
            this.mostrarMensajeError('EL VALOR MÍNIMO A DEPOSITAR ES: ' + this.depositoinicial);
            return;
        }
        if (this.tran === 5) {
            if (this.total >= 5000 && !this.imprimeLicitud) {
                this.controllavado = true;
                this.mostrarMensajeError("INGRESE LOS DATOS DEL LICITUD DE FONDOS")
                return;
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
        this.rqMantenimiento.coperacionsorteo = this.rqMantenimiento.coperacion;
        this.rqMantenimiento.coperacionvista = this.rqMantenimiento.coperacion;
        this.rqMantenimiento.numboletos = this.lBoletosAux;
        if (this.rqMantenimiento.nombrepersona == undefined) {
            this.rqMantenimiento.nombrepersona = this.rqMantenimiento.nombrepersonatran;
        }
        //this.rqMantenimiento.numespecies = this.lEspeciesAux;

        this.crearDtoMantenimiento();
        super.addMantenimientoPorAlias(this.cheques.alias, this.cheques.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.billetes.alias, this.billetes.getMantenimiento(3));
        if (this.controllavado) {
            if (!this.imprimeLicitud) {
                this.mostrarMensajeError("IMPRIMA LA LICITUD DE FONDOS PARA CONTINUAR");
                return;
            }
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

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            let automatico = false;
            if (this.tran === 1 || this.tran === 1007 || this.tran === 5) {
                automatico = true;
            }
            this.imprimir.ejecutar(resp, automatico, this.tran === 8 ? true : false);
        }
        if (!this.estaVacio(resp.controllavado) && resp.controllavado) {
            this.controllavado = resp.controllavado;
            this.montoAcumulado = resp.montoAcumulado;

        }
    }

    /**
    * ObtenerNumBoletos
    */
    public obtenerNumBoletoEspecie() {
        this.lBoletosAux = [];
        //this.lEspeciesAux = [];
        if (this.lBoletos.length !== 0) {
            this.lBoletosAux = this.lBoletos.map(dato => {
                if (dato.numboleto.length !== 0 ? dato.numboleto !== "" : false) {
                    var numBoleto = dato.numboleto.trim();
                    return numBoleto;
                }
            });

            /*this.lEspeciesAux = this.lBoletos.map(dato => {
                if (dato.numespecie.length !== 0 ? dato.numespecie !== "" : false) {
                    var numEspecie = dato.numespecie.trim();
                    return numEspecie;
                }
            });*/

            this.lBoletosAux = this.lBoletosAux.filter(dato => {
                return dato !== undefined && dato !== '';
            });
            /*this.lEspeciesAux = this.lEspeciesAux.filter(dato => {
                return dato !== undefined && dato !== '';
            });*/

        }


    }

    /**
    * VerificarBoletosMonto
    */
    public verificarBoletosMonto() {
        //var lBoletosAux = [];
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

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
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
        this.consultaValidacionPersonaBoletos();
        //this.consultaValidacionPersonaBoletos(this.BOLETOSVINCULACIONES);
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        if (this.tran === 1004) {
            this.lovOperacionVista.rqConsulta.permitecertificados = '1';
        }

        if (this.tran === 1007) {
            this.lovOperacionVista.mfiltros.cproducto = 3;
        }

        if (this.tran === 5) {
            // deposito de apertura.
            this.lovOperacionVista.mfiltros.cestatus = 'APR';
        }
        if (this.tran === 25) {
            this.lovOperacionVista.showDialogEmpresa();
            return;
        }
        this.lovOperacionVista.showDialogPersona();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: RegSelected<LovOperacionVistaI>): void {
        this.mcampos = reg.registro.mcampos;
        this.mcampos.cpersona = reg.registro.mcampos.cpersona;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.coperacionvista = reg.registro.coperacion;
        this.mcampos.tipoidentificacion = reg.registro.mcampos.tipoidentificacion;

        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.coperacion = reg.registro.coperacion;
        this.rqMantenimiento.nombrepersona = reg.registro.nombre;
        if (reg.registro.depositoinicial !== undefined) {
            this.lregistros[0].monto = reg.registro.depositoinicial;
            this.total = reg.registro.depositoinicial;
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

        this.consultaValidacionPersonaBoletos();
    }

    public consultaValidacionPersonaBoletos() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'PER-BOL-SOR-CARRO';
        rqConsulta.monto = this.total;
        rqConsulta.cpersona = this.mcampos.cpersona;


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
                    this.montosDisponibles = resp.montosdisponibles;
                },
                error => {
                    this.isBoletosPermitidos = false;
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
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
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.lineaimporg = resp.lineaimp;
                    this.lineaimp = resp.lineaimp;
                    this.lado = resp.lado;
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    mostrarDetalleCheques(): void {
        if (!this.controllavado)
            this.cheques.mostrarDialogo();
    }


    fijarValorCheques(data: any) {
        this.lregistros[1].monto = data.total;
        this.sumaTotal();
    }

    mostrarDetalleBilletes(): void {
        if (!this.controllavado)
            this.billetes.mostrarDialogo();
    }

    fijarValorBilletes(data: any) {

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
        this.lBoletos = [];
        this.lValoresParam.forEach(dato => {
            if (dato.valor == this.total) {
                for (let index = 0; index < dato.boleto; index++) {
                    this.lBoletos.push({ numboleto: '', numespecie: '' });
                }
            }
        });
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
        this.lavado.nombreReporteJasper = '5/licitud_fondos.jasper';
        this.lavado.nombreArchivo = 'LICITUD_FONDOS';

        // Agregar parametros
        this.lavado.parametros.coperacion = this.lovOperacionVista.mcampos.coperacionvista;
        this.lavado.parametros.ccompania = this.appService.dtoServicios.mradicacion.ccompania.toString();
        this.lavado.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
        this.lavado.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal.toString();

        if (!this.imprimeLicitud) {


            if (this.lregistros != null && this.lregistros[0] != null && this.lregistros[0].monto != null) {
                this.efectivo = this.lregistros[0].monto;
            }

            if (this.lregistros != null && this.lregistros[1] != null && this.lregistros[1].monto != null) {
                this.cheque = this.lregistros[1].monto;
            }
            if (this.cheque > 0) {
                this.montoAcumulado = parseFloat((this.montoAcumulado - this.cheque).toFixed(2));
            }
        }
        this.lavado.parametros.origenFondos = this.rqMantenimiento.origen
        this.lavado.parametros.destinoFondos = this.rqMantenimiento.destino
        if (this.esdepositoinicial) {
            this.lavado.parametros.efectivo = (this.montoAcumulado > 0) ? this.montoAcumulado.toString() : this.efectivo.toString();
        } else {
            this.lavado.parametros.efectivo = (this.montoAcumulado).toString();
        }

        this.lavado.parametros.cheque = this.cheque.toString();

        this.lavado.parametros.identipersonatran = '';
        this.lavado.parametros.nombrepersonatran = '';
        if (this.mcampos != null && this.mcampos.mismodepositante != null && !this.mcampos.mismodepositante) {
            this.lavado.parametros.identipersonatran = this.rqMantenimiento.identipersonatran;
            this.lavado.parametros.nombrepersonatran = this.rqMantenimiento.nombrepersonatran;
        }
        this.imprimeLicitud = true;
        this.lavado.generaReporteCore();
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
}
