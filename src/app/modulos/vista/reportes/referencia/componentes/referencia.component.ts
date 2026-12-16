import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { ImpresionService } from '../../../../../util/servicios/impresion.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SelectItem } from 'primeng/api';
import { ImprimirComponent } from '../../../../../util/componentes/imprimircaja/componentes/imprimir.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-referencia',
    templateUrl: 'referencia.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, ImprimirComponent, JasperModule, LovPersonasComponent],
})
export class ReferenciaComponent extends BaseComponent implements OnInit, AfterViewInit {

    public ltipoEstatus: SelectItem[] = [{ label: '...', value: null }, { label: 'TODOS', value: "T" },
    { label: 'VIGENTE', value: "VIG" }, { label: 'CANCELADA', value: "CAN" }
    ];


    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild("LovOperVistaComponent", { static: false })
    private lovOperacionVista: LovOperVistaComponent;

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    @ViewChild("fiscal", { static: false })
    public fiscal: JasperComponent;

    @ViewChild("LovPersonasComponent", { static: true })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(ImprimirComponent, { static: false })
    public imprimir: ImprimirComponent;

    consultaRubros = true;

    public total = 0;
    public mostrarbtnimpresion = false;
    public validartodos = false;
    public editavista = false;
    public editaplazo = false;
    public editacartera = false;
    public codigoReporte = '5/certificbancarioanx8.jasper';
    public codigocertificado: any = {};
    public ctransaccionReimpresion = 640;
    public ctransaccionImpresion = 1045;
    public generadoReporte = false;
    certificadoSeleccionado: any = null;
    public listaCertificado = [];

    textoimpresion: string;

    constructor(router: Router, appService: AppService, public impresionService: ImpresionService) {
        super(router, appService, 'DtoRubro', 'RUBROS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
        this.consultar();
    }

    ngAfterViewInit() {
    }

    actualizar() {
        super.actualizar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        if (this.tran === this.ctransaccionReimpresion || this.tran === this.ctransaccionImpresion) {
            this.editable = false;
            return;
        }
        this.rqConsulta.CODIGOCONSULTA = 'RUBROSTRANSACCION';
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {

        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
        this.addConsulta(consulta);
        return consulta;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod == "OK") {
            this.listaCertificado = resp.LISTACERTIFICADOS;
            if (this.listaCertificado.length == 0) {
                this.mostrarMensajeWarn("PERSONA NO POSEE CERTIFICADOS EMITIDOS")
            } else {
                if (this.tran === this.ctransaccionImpresion) {
                    this.seleccionarMaxSecuencia();
                }
            }

        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.tran === 609) {
            if (this.estaVacio(this.rqMantenimiento.coperacion)) {
                this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
                return;
            }
        }


        if (this.estaVacio(this.rqMantenimiento.cpersona)) {
            this.mostrarMensajeError('INFORMACION DE PERSONA REQUERIDA');
            return;
        }
        if (this.tran === 609 || this.tran === this.ctransaccionImpresion || this.tran === this.ctransaccionReimpresion) {
            if (!this.validaCheck()) {
                this.mostrarMensajeError('COMPLETAR INFORMACION REQUERIDA');
                return;
            }

            if (this.rqMantenimiento.cestatus == undefined || this.rqMantenimiento.cestatus == null) {
                this.mostrarMensajeError('COMPLETAR INFORMACION REQUERIDA (ESTADO)');
                return;
            }
        }



        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacionvista = this.mcampos.coperacionvista;

        this.rqMantenimiento.vistatitular = this.mcampos.titvista;
        this.rqMantenimiento.vistatutor = this.mcampos.tutorvista;
        this.rqMantenimiento.vistacotitular = this.mcampos.cotvista;

        this.rqMantenimiento.plazotitular = this.mcampos.titplazo;
        this.rqMantenimiento.plazobeneficiario = this.mcampos.beneficiarioplazo;
        this.rqMantenimiento.plazocotitular = this.mcampos.cotplazo;

        this.rqMantenimiento.carteradeudor = this.mcampos.deudoscart;
        this.rqMantenimiento.carteracodeudor = this.mcampos.codeudorcart;
        this.rqMantenimiento.carteragarante = this.mcampos.garantecart;
        if (this.tran == this.ctransaccionReimpresion || this.tran == this.ctransaccionImpresion) {
            this.rqMantenimiento.codigocertificado = this.codigocertificado.numerocertificado;
            this.rqMantenimiento.csucursalemision = this.codigocertificado.csucursalemision;
            this.rqMantenimiento.cagenciaemision = this.codigocertificado.cagenciaemision;
            this.rqMantenimiento.cpersona = this.codigocertificado.cpersona;
        }
        this.rqMantenimiento.tieneCosto = true;

        // this.rqMantenimiento.cpersona = this.mcampos.cpersona;
        this.rqMantenimiento.monto = this.total;
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            if (this.tran != this.ctransaccionReimpresion && this.tran != this.ctransaccionImpresion) {
                if (resp.textoimpresion != undefined) {
                    this.textoimpresion = resp.textoimpresion;
                    // this.imprimir();

                }
                if (this.tran == 21)
                    this.imprimir.ejecutar(resp, true, false);
                this.mostrarbtnimpresion = true;
                this.codigocertificado.numerocertificado = resp.NUMEROCERTIFICADO;
                this.codigocertificado.csucursalemision = this.appService.dtoServicios.mradicacion.csucursal;
                this.codigocertificado.cagenciaemision = this.appService.dtoServicios.mradicacion.cagencia;
            }
        }
    }

    validaGrabar() {
        if (!this.validaFiltrosConsulta('DEBE COMPLETAR LOS CAMPOS REQUERIDOS')) {
            return false;
        }
        return super.validaGrabar();
    }

    public consultarCosto() {
        this.calculaComision(0);
    }

    public SeleccioneRegistro() {
        if (this.grabo) {
            return;
        }

        this.vistaCamposFalso();
        this.carteraCamposFalso();
        this.plazoCamposFalso();
        let reg = this.certificadoSeleccionado;
        this.rqMantenimiento.cestatus = reg.cestatus;
        this.cliquearCertificados(reg);
        this.listaCertificado.forEach(certificado => {
            if (certificado.pk != reg.pk) {
                certificado.checked = false
            } else {
                certificado.checked = true;
            }
        });
    }

    /**
     * seleccionarMaxSecuencia
     */
    public seleccionarMaxSecuencia() {
        const listaCertificadoAux = this.listaCertificado;
        var lisSecuencialCertificado: number[] = [];
        this.listaCertificado.forEach(data => {
            var reg = data.pk.numerocertificado.split('-');
            lisSecuencialCertificado.push(Number(reg[2]));
        });
        var maxSecuencial = Math.max(...lisSecuencialCertificado);
        this.listaCertificado = listaCertificadoAux.map((data) => {
            var reg = data.pk.numerocertificado.split('-');
            if (Number(reg[2]) === maxSecuencial) {
                this.certificadoSeleccionado = data;
                return data;
            }
        });
        this.listaCertificado = this.listaCertificado.filter(dato => {
            return dato !== undefined && dato !== '';
        });
        this.SeleccioneRegistro();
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


        this.rqMantenimiento.cpersona = resp.OPERACION.cpersona;


        this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
        this.rqMantenimiento.coperacion = this.mcampos.coperacionvista;
        this.editable = true;
        this.consultarCosto();
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.showDialogPersona();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.coperacionvista = reg.registro.coperacion;

        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.coperacion = reg.registro.coperacion;
        this.rqMantenimiento.cpersona = reg.registro.mcampos.cpersona;
        this.editable = true;
        this.consultarCosto();
    }


    /**Muestra lov de personas a la vista. */
    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipodepersona = 'N';
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.rqMantenimiento.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.editable = true;
            if (this.tran === this.ctransaccionReimpresion) {
                this.editable = false;
                this.consultaCertificados();
            } if (this.tran === this.ctransaccionImpresion) {
                this.consultaCertificados();
            } else {
                if (this.tran != 640)
                    this.consultarCosto();
            }
        }
    }

    public consultaCertificados() {
        this.integerToFormatoFecha(parseInt(this.appService.dtoServicios.mradicacion.fcontable));
        let mfiltrosespaUnificacion = {};
        if (this.tran == 640) {
            mfiltrosespaUnificacion = {
                't.pk.cpersona=': this.rqMantenimiento.cpersona,
                'femision =': parseInt(this.appService.dtoServicios.mradicacion.fcontable),
                '(t.vistatitular = ': ' 1 or t.vistatutor =1 or t.vistacotitular = 1  or t.plazotitular = 1 or t.plazobeneficiario = 1 or t.plazocotitular = 1 or t.carteradeudor = 1 or t.carteracodeudor =1 or t.carteragarante = 1)',
                't.reversado =': "'N'  OR t.reversado IS NULL   "
            };
        } else {
            mfiltrosespaUnificacion = {
                't.pk.cpersona=': this.rqMantenimiento.cpersona,
                'femision =': parseInt(this.appService.dtoServicios.mradicacion.fcontable),
                't.reversado =': "'N'  OR t.reversado IS NULL   "
            };
        }
        const consultaCertificados = super.crearConsulta(' TperCertificados', 'Y', 't.pk', null, mfiltrosespaUnificacion);
        consultaCertificados.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal = t.pk.csucursalemision');

        this.addConsultaPorAlias("LISTACERTIFICADOS", consultaCertificados);
        this.ejecutarConsultaCatalogos();
        super.consultar();
    }


    public imprimirAux() {
        this.impresionService.imprimirTextoPlano(this.textoimpresion, this.appService.dtoServicios.mradicacion.host_imp_slip);
    }

    public calculaComision(monto: number) {

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CALCULARCOMISIONES';
        rqConsulta.coperacion = this.mcampos.coperacionvista;
        rqConsulta.cpersona = this.rqMantenimiento.cpersona;
        rqConsulta.cconcepto = 19;
        rqConsulta.monto = monto;
        rqConsulta.cmoneda = this.rqMantenimiento.cmoneda;
        rqConsulta.rubro = 1;
        if (this.tran === 21) {
            rqConsulta.cconcepto = 8;
            rqConsulta.cmoneda = 'USD';
        }

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    const lrubrosresp = resp.RUBROS;
                    for (const i in this.lregistros) {
                        if (this.lregistros.hasOwnProperty(i)) {
                            const item = this.lregistros[i];
                            for (const j in lrubrosresp) {
                                if (lrubrosresp.hasOwnProperty(j)) {
                                    const itemresp = lrubrosresp[j];
                                    if (item.rubro === itemresp.rubro) {
                                        item.monto = itemresp.valor;
                                    }
                                }
                            }
                        }
                    }
                    this.sumaTotal();
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    public sumaTotal() {
        this.total = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (!this.estaVacio(item.monto) && !isNaN(item.monto) && (item.desabilitar)) {
                    this.total += parseFloat(item.monto);
                }
            }
        }
        this.total = parseFloat(this.total.toFixed(2));
    }

    // selecciona todas las opciones
    public manejaTodos(event: any): boolean {
        if (event.checked) {
            // vista
            this.vistaCamposVerdadero();
            // plazo
            this.plazoCamposVerdadero();
            // cartera
            this.carteraCamposVerdadero();
            // habilita editar opciones
            this.editavista = true;
            this.editaplazo = true;
            this.editacartera = true;
            return this.validartodos = true;
        } else {
            // vista
            this.vistaCamposFalso();
            // plazo
            this.plazoCamposFalso();
            // cartera
            this.carteraCamposFalso()
            // deshabilita editar opciones
            this.editavista = false;
            this.editaplazo = false;
            this.editacartera = false;
            return this.validartodos = false;
        }
    }

    // selecciona opciones vista
    public manejaTodosVista(event: any): boolean {
        if (event.checked) {
            this.vistaCamposVerdadero();
            this.editavista = true;
            return this.validartodos = true;
        } else {
            this.editavista = false;
            this.vistaCamposFalso();
            return this.validartodos = false;
        }
    }

    // selecciona opciones plazo
    public manejaTodosPlazo(event: any): boolean {
        if (event.checked) {
            this.plazoCamposVerdadero();
            this.editaplazo = true;
            return this.validartodos = true;
        } else {
            this.plazoCamposFalso();
            this.editaplazo = false;
            return this.validartodos = false;
        }
    }

    // selecciona opciones cartera
    public manejaTodosCartera(event: any): boolean {
        if (event.checked) {
            this.carteraCamposVerdadero();
            this.editacartera = true;
            return this.validartodos = true;
        } else {
            this.carteraCamposFalso();
            this.editacartera = false;
            return this.validartodos = false;
        }
    }

    public vistaCamposVerdadero() {
        this.rqMantenimiento.vista = true;
        this.mcampos.titvista = true;
        this.mcampos.tutorvista = true;
        this.mcampos.cotvista = true;
    }
    public vistaCamposFalso() {
        this.rqMantenimiento.vista = false;
        this.mcampos.titvista = false;
        this.mcampos.tutorvista = false;
        this.mcampos.cotvista = false;
    }
    public plazoCamposVerdadero() {
        this.rqMantenimiento.plazo = true;
        this.mcampos.titplazo = true;
        this.mcampos.beneficiarioplazo = true;
        this.mcampos.cotplazo = true;
    }
    public plazoCamposFalso() {
        this.rqMantenimiento.plazo = false;
        this.mcampos.titplazo = false;
        this.mcampos.beneficiarioplazo = false;
        this.mcampos.cotplazo = false;
    }
    public carteraCamposVerdadero() {
        this.rqMantenimiento.cartera = true;
        this.mcampos.cartera = true;
        this.mcampos.deudoscart = true;
        this.mcampos.garantecart = true;
        this.mcampos.codeudorcart = true;
        this.mcampos.garantecart = true;
    }
    public carteraCamposFalso() {
        this.rqMantenimiento.cartera = false;
        this.mcampos.deudoscart = false;
        this.mcampos.garantecart = false;
        this.mcampos.codeudorcart = false;
        this.mcampos.garantecart = false;
    }

    public validaCheck(): boolean {
        if (this.rqMantenimiento.vista || this.rqMantenimiento.plazo || this.rqMantenimiento.cartera) {
            return this.validartodos = true;
        } else {
            return this.validartodos = false;
        }
    }

    // habilita editar opciones vista
    public manejaEditaVista(event: any): boolean {
        if (event.checked) {
            return this.editavista = true;
        } else {
            return this.editavista = false;;
        }
    }

    // habilita editar opciones plazo
    public manejaEditaPlazo(event: any): boolean {
        if (event.checked) {
            return this.editaplazo = true;
        } else {
            return this.editaplazo = false;;
        }
    }

    // habilita editar opciones cartera
    public manejaEditaCartera(event: any): boolean {
        if (event.checked) {
            return this.editacartera = true;
        } else {
            return this.editacartera = false;;
        }
    }

    public cliquearCertificados(reg) {
        this.codigocertificado = reg.pk;
        this.mcampos.cotvista = reg.vistacotitular;
        this.mcampos.titvista = reg.vistatitular;
        this.mcampos.tutorvista = reg.vistatutor;

        if (reg.vistacotitular || reg.vistatitular || reg.vistatutor) {
            this.rqMantenimiento.vista = true;
        }
        if (reg.vistacotitular && reg.vistatitular && reg.vistatutor) {
            this.mcampos.todosvista = true;
        }
        // Agregar parametros cartera
        this.mcampos.codeudorcart = reg.carteracodeudor;
        this.mcampos.deudoscart = reg.carteradeudor;
        this.mcampos.garantecart = reg.carteragarante;
        if (reg.carteracodeudor || reg.carteradeudor || reg.carteragarante) {
            this.rqMantenimiento.cartera = true;
        }
        if (reg.carteracodeudor && reg.carteradeudor && reg.carteragarante) {
            this.mcampos.todoscartera = true;
        }
        // Agregar parametros plazo
        this.mcampos.beneficiarioplazo = reg.plazobeneficiario;
        this.mcampos.cotplazo = reg.plazocotitular;
        this.mcampos.titplazo = reg.plazotitular;

        if (reg.plazobeneficiario || reg.plazocotitular || reg.plazotitular) {
            this.rqMantenimiento.plazo = true;
        }
        if (reg.plazobeneficiario && reg.plazocotitular && reg.plazotitular) {
            this.mcampos.todosplazo = true;
        }
        if (this.mcampos.todosplazo && this.mcampos.todoscartera && this.mcampos.todosvista) {
            this.mcampos.todos = true;
        }
        this.rqMantenimiento.comentariocertificado = reg.comentario;
    }
    CertificadoBancario(): void {

        this.fiscal.encerar();
        this.fiscal.nombreReporteJasper = this.codigoReporte;
        if (this.rqMantenimiento.cestatus == undefined || this.rqMantenimiento.cestatus == null) {
            this.mostrarMensajeError('COMPLETAR INFORMACION REQUERIDA (ESTADO)');
            return;
        }
        this.fiscal.parametros.comentario = this.rqMantenimiento.comentariocertificado;
        this.fiscal.parametros.cestatus = this.rqMantenimiento.cestatus;
        this.fiscal.nombreArchivo = 'CERTIFICADO BANCARIO';

        // Agregar parametros vista
        this.fiscal.parametros.vistatitular = 0;
        this.fiscal.parametros.vistatutor = 0;
        this.fiscal.parametros.vistacotitular = 0;

        // Agregar parametros cartera
        this.fiscal.parametros.deudor = 0;
        this.fiscal.parametros.codeudor = 0;
        this.fiscal.parametros.garante = 0;

        // Agregar parametros plazo
        this.fiscal.parametros.plazotitular = 0;
        this.fiscal.parametros.plazobeneficiario = 0;
        this.fiscal.parametros.plazocotitular = 0;
        if (this.tran == this.ctransaccionReimpresion || this.tran == 21 || this.tran == this.ctransaccionImpresion) {
            this.mcampos.coperacionvista = "";
        }


        if (this.mcampos.coperacionvista != undefined) {
            if (this.mcampos.todos != undefined && this.mcampos.todos != null && this.mcampos.todos) {
                this.fiscal.parametros.vistatitular = 1;
                this.fiscal.parametros.vistatutor = 1;
                this.fiscal.parametros.vistacotitular = 1;

                // Agregar parametros cartera
                this.fiscal.parametros.deudor = 1;
                this.fiscal.parametros.codeudor = 1;
                this.fiscal.parametros.garante = 1;

                // Agregar parametros plazo
                this.fiscal.parametros.plazotitular = 1;
                this.fiscal.parametros.plazobeneficiario = 1;
                this.fiscal.parametros.plazocotitular = 1;
            } else {
                //reporte de vista
                if (this.mcampos.todosvista) {
                    this.fiscal.parametros.vistatitular = 1;
                    this.fiscal.parametros.vistatutor = 1;
                    this.fiscal.parametros.vistacotitular = 1;

                } else {
                    if (this.mcampos.titvista != undefined && this.mcampos.titvista != null && this.mcampos.titvista != ""
                        && this.mcampos.titvista)
                        this.fiscal.parametros.vistatitular = 1;

                    if (this.mcampos.tutorvista != undefined && this.mcampos.tutorvista != null && this.mcampos.tutorvista != ""
                        && this.mcampos.tutorvista)
                        this.fiscal.parametros.vistatutor = 1;

                    if (this.mcampos.cotvista != undefined && this.mcampos.cotvista != null && this.mcampos.cotvista != ""
                        && this.mcampos.cotvista)
                        this.fiscal.parametros.vistacotitular = 1;
                }

                //reporte de plazo
                if (this.mcampos.todosplazo) {
                    this.fiscal.parametros.plazotitular = 1;
                    this.fiscal.parametros.plazobeneficiario = 1;
                    this.fiscal.parametros.plazocotitular = 1;
                } else {
                    if (this.mcampos.titplazo != undefined && this.mcampos.titplazo != null && this.mcampos.titplazo != ""
                        && this.mcampos.titplazo)
                        this.fiscal.parametros.plazotitular = 1;

                    if (this.mcampos.beneficiarioplazo != undefined && this.mcampos.beneficiarioplazo != null && this.mcampos.beneficiarioplazo != ""
                        && this.mcampos.beneficiarioplazo)
                        this.fiscal.parametros.plazobeneficiario = 1;

                    if (this.mcampos.cotplazo != undefined && this.mcampos.cotplazo != null && this.mcampos.cotplazo != ""
                        && this.mcampos.cotplazo)
                        this.fiscal.parametros.plazocotitular = 1;
                }
                //reporte de cartera
                if (this.mcampos.todoscartera) {
                    this.fiscal.parametros.deudor = 1;
                    this.fiscal.parametros.codeudor = 1;
                    this.fiscal.parametros.garante = 1;
                } else {
                    if (this.mcampos.deudoscart != undefined && this.mcampos.deudoscart != null && this.mcampos.deudoscart != ""
                        && this.mcampos.deudoscart)
                        this.fiscal.parametros.deudor = 1;

                    if (this.mcampos.codeudorcart != undefined && this.mcampos.codeudorcart != null && this.mcampos.codeudorcart != ""
                        && this.mcampos.codeudorcart)
                        this.fiscal.parametros.codeudor = 1;

                    if (this.mcampos.garantecart != undefined && this.mcampos.garantecart != null && this.mcampos.garantecart != ""
                        && this.mcampos.garantecart)
                        this.fiscal.parametros.garante = 1;
                }
            }
            if (this.fiscal.parametros.vistatitular == 0 &&
                this.fiscal.parametros.vistatutor == 0 &&
                this.fiscal.parametros.vistacotitular == 0 &&

                // Agregar parametros cartera
                this.fiscal.parametros.deudor == 0 &&
                this.fiscal.parametros.codeudor == 0 &&
                this.fiscal.parametros.garante == 0 &&

                // Agregar parametros plazo
                this.fiscal.parametros.plazotitular == 0 &&
                this.fiscal.parametros.plazobeneficiario == 0 &&
                this.fiscal.parametros.plazocotitular == 0) {
                this.mostrarMensajeError("SELECCIONE UNA OPCIÓN PARA GENERAR EL CERTIFICADO ")
            } else {
                this.fiscal.parametros.cpersona = this.rqMantenimiento.cpersona + '|long';
                this.fiscal.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario.toString();
                this.fiscal.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
                this.fiscal.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
                this.fiscal.parametros.numerocertificado = this.codigocertificado.numerocertificado;
                this.fiscal.parametros.csucursalemision = parseInt(this.codigocertificado.csucursalemision);
                this.fiscal.parametros.cagenciaemision = parseInt(this.codigocertificado.cagenciaemision);
                if (this.tran == this.ctransaccionReimpresion)
                    this.fiscal.parametros.reimpresion = 1;
                this.fiscal.generaReporteCore();
            }

        } else {
            this.mostrarMensajeError("SELECCIONE UN TIPO DE OPERACIÓN")
        }
    }
}
