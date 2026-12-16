import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { Producto, Productos } from '@cima/util/utilidad/Productos';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-cartera-general',
    templateUrl: 'general.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, JasperModule]
})
export class GeneralComponent extends BaseComponent implements OnInit {

    public ltipoEstatus: SelectItem[] = [{ label: '...', value: null }, { label: 'TODOS', value: "T" },
    { label: 'VIGENTE', value: "VIG" }, { label: 'CANCELADA', value: "CAN" }
    ];


    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    @ViewChild(JasperComponent, { static: false })
    public fiscal: JasperComponent;

    public validartodos = false;
    public editavista = false;
    public editaplazo = false;
    public editacartera = false;
    public mostrarPlazo = false;
    public mostrarCartera = false;

    public tieneCredito = false;
    public tieneSoloCuentaBono = false;

    public codigocertificado: any = {};
    public mostrarbtnimpresion = false;
    mostrarGrabar = true;
    mensaje = "";

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TperCertificados', 'PERCERTIFICADOS', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        // super.init();
    }


    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    // Inicia CONSULTA *********************
    consultar() {
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
        consulta.cantidad = 100;
        this.addConsulta(consulta);
        return consulta;
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.tieneCredito = false;
        this.tieneSoloCuentaBono = false;
        if (resp.cod === 'OK') {
            /* if(typeof(resp.CARTERAS) != "undefined"){
                 if(resp.CARTERAS.length>0 || resp.CARTERASGARANTE.length>0){
                     this.tieneCredito=true;
                     this.mostrarMensajeError("SOCIO ES TIENE CRÉDITOS O ES GARANTE TIENE CUOTAS VENCIDAS (), NO SE PUEDE GENERAR EL CERTIFICADO");
                     return;
                 }
              }*/

            let tieneOtrasCuentas = false;
            if (typeof (resp.CUENTAS) != "undefined") {
                if (resp.CUENTAS.length > 0) {
                    resp.CUENTAS.forEach(cuenta => {
                        if (cuenta.ctipoproducto == Productos.AHORRO_CLIENTE_BONO.cTipoProducto && cuenta.cproducto == Productos.AHORRO_CLIENTE_BONO.cProducto) {
                            this.tieneSoloCuentaBono = true;
                        } else {
                            tieneOtrasCuentas = true;
                        }
                    });
                } else {
                    this.mensaje = "SOCIO NO POSEE CUENTAS, NO SE PUEDE GENERAR EL CERTIFICADO";
                    this.mostrarMensajeError(this.mensaje);
                    this.mostrarGrabar = false;
                    return;
                }
            }

            if (tieneOtrasCuentas) {
                this.mensaje = "SOCIO POSEE OTRAS CUENTAS, NO SE PUEDE GENERAR EL CERTIFICADO";
                this.mostrarMensajeError(this.mensaje);
                this.tieneSoloCuentaBono = false;
                this.mostrarGrabar = false;
                return;
            }
            else {
                this.tieneSoloCuentaBono = true;
            }
        }
    }

    consultaGenericos(cpersona) {
        let estadoCredito = "VIG";
        let mfiltrosesp = {
            't.cpersona=': cpersona,
            't.cestatus =': "'" + estadoCredito + "'"
        };
        const consultaCartera = super.crearConsulta('TcarOperacion ', 'Y', 't.pk', null, mfiltrosesp);
        this.addConsultaPorAlias("CARTERAS", consultaCartera);

        let mfiltrosespgarante = {
            'j.pk.coperacion = ': " t.pk",
            'k.pk.coperacion = ': " t.pk",
            't.cestatus not in ': "('NEG','CAN','APR')",
            'k.fvencimiento < ': parseInt(this.appService.dtoServicios.mradicacion.fcontable),
            'k.fpago IS NULL': '',
            'j.crelacion = ': 2,
            'j.pk.cpersona =': +cpersona
        };
        const consultaCarteraGarante = super.crearConsulta('TcarOperacionPersona j , TcarOperacionCuota k,   TcarOperacion ', 'Y', 't.pk', null, mfiltrosespgarante);
        this.addConsultaPorAlias("CARTERASGARANTE", consultaCarteraGarante);
        //this.ejecutarConsultaCatalogos();
        let estado = "ACT";
        let mfiltrosespaCuentas = {
            't.cpersona = ': cpersona,
            't.cestatus =': "'" + estado + "'"
        };
        const consultaCuentas = super.crearConsulta('TvisOperacion ', 'Y', 't.pk', null, mfiltrosespaCuentas);
        this.addConsultaPorAlias("CUENTAS", consultaCuentas);
        this.ejecutarConsultaCatalogos();
        super.consultar();
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.rqMantenimiento.cpersona)) {
            this.mostrarMensajeError('INFORMACION DE PERSONA REQUERIDA');
            return;
        }
        if (!this.validaCheck()) {
            this.mostrarMensajeError('COMPLETAR INFORMACION REQUERIDA');
            return;
        }

        if (this.rqMantenimiento.cestatus == undefined || this.rqMantenimiento.cestatus == null) {
            this.mostrarMensajeError('COMPLETAR INFORMACION REQUERIDA (ESTADO)');
            return;
        }

        if (!this.tieneSoloCuentaBono) {
            this.mostrarMensajeError(this.mensaje);
            return;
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
        this.rqMantenimiento.carteradeudor = this.mcampos.garantecart;
        this.rqMantenimiento.tieneCosto = false;
        this.crearDtoMantenimiento();
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        this.actualizar();
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        return super.validaFiltrosConsulta('CAMPOS REQUERIDOS');
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            this.mostrarbtnimpresion = true;

            this.codigocertificado.numerocertificado = resp.NUMEROCERTIFICADO;
            this.codigocertificado.csucursalemision = this.appService.dtoServicios.mradicacion.csucursal;
            this.codigocertificado.cagenciaemision = this.appService.dtoServicios.mradicacion.cagencia;
        }
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.rqMantenimiento.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.editable = true;
            this.consultaGenericos(this.rqMantenimiento.cpersona);
        }
    }

    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipodepersona = 'N';
        if (this.tran === 6) {
            this.lovPersonas.mfiltrosesp.csocio = 'is not null';
        }
        this.lovPersonas.showDialog();
    }

    CertificadoBancario(): void {

        this.fiscal.encerar();
        this.fiscal.nombreReporteJasper = '5/certificbancarioanx8.jasper';
        this.fiscal.nombreArchivo = 'CERTIFICADO BANCARIO';
        this.fiscal.parametros.comentario = this.rqMantenimiento.comentariocertificado;
        this.fiscal.parametros.cestatus = this.rqMantenimiento.cestatus;
        // Agregar parametros
        this.fiscal.parametros.mostrarvista = "0";
        this.fiscal.parametros.mostrarcartera = "0";
        this.fiscal.parametros.mostrarplazo = "0";

        if (this.rqMantenimiento.cpersona != undefined) {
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

            if (this.mcampos.todos != undefined && this.mcampos.todos != null && this.mcampos.todos) {
                this.fiscal.parametros.vistatitular = 1;
                this.fiscal.parametros.vistatutor = 1;
                this.fiscal.parametros.vistacotitular = 1;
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
            }
            if (this.fiscal.parametros.vistatitular == 0 &&
                this.fiscal.parametros.vistatutor == 0 &&
                this.fiscal.parametros.vistacotitular == 0) {
                this.mostrarMensajeError("SELECCIONE UNA OPCIÓN PARA GENERAR EL CERTIFICADO ")
            } else {
                this.fiscal.parametros.cpersona = this.rqMantenimiento.cpersona + '|long';
                this.fiscal.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario.toString();
                this.fiscal.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
                this.fiscal.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;


                this.fiscal.parametros.numerocertificado = this.codigocertificado.numerocertificado;
                this.fiscal.parametros.csucursalemision = parseInt(this.codigocertificado.csucursalemision);
                this.fiscal.parametros.cagenciaemision = parseInt(this.codigocertificado.cagenciaemision);
                this.fiscal.generaReporteCore();
            }

        } else {
            this.mostrarMensajeError("SELECCIONE UN SOCIO")
        }
    }

    // selecciona todas las opciones
    public manejaTodos(event: any): boolean {
        if (event.checked) {
            // vista
            this.vistaCamposVerdadero();
            // plazo
            // this.plazoCamposVerdadero();
            // cartera
            //  this.carteraCamposVerdadero();
            // habilita editar opciones 
            this.editavista = true;
            //  this.editaplazo = true;
            //   this.editacartera = true;
            //  return this.validartodos = true;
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
        if (this.rqMantenimiento.vista || this.mcampos.titvista || this.mcampos.tutorvista || this.mcampos.cotvista || this.rqMantenimiento.plazo || this.mcampos.titplazo || this.mcampos.beneficiarioplazo
            || this.mcampos.cotplazo || this.rqMantenimiento.cartera || this.mcampos.deudoscart || this.mcampos.garantecart || this.mcampos.codeudorcart || this.mcampos.garantecart
        ) {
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
}
