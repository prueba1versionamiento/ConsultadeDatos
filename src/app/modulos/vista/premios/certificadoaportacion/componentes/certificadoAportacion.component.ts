import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovConceptoComponent } from '../../../../monetario/lov/concepto/componentes/lov.concepto.component';
import { SelectItem } from 'primeng/api';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { LovCuentasFitComponent } from '@cima/modulos/cartera/daquilema/lov/cuentasfit/componentes/lov.cuentasFit.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-certificado-aportacion',
    templateUrl: 'certificadoAportacion.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, LovCuentasFitComponent, JasperModule, LovUsuariosComponent]
})
export class CertificadoAportacionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('reporte', { static: false })
    public jasper: JasperComponent;

    @ViewChild('lovpersona', { static: false })
    private lovPersonas: LovPersonasComponent;


    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;


    /*@ViewChild(LovOperacionVistaComponent, { static: false })
    private lovOperacionVista: LovOperacionVistaComponent;*/

    @ViewChild(LovConceptoComponent, { static: false })
    private lovConcepto: LovConceptoComponent;

    @ViewChild(LovCuentasFitComponent, { static: false })
    private lovOperacionVistaCertificados: LovCuentasFitComponent;

    @ViewChild('lavado', { static: false })
    public lavado: JasperComponent;
    public afectasucursaloperacion = true; // false genera intersucursales
    //public controllavado = false;
    //public licitudfondos = false;

    public permitirTodo = false;
    public permitirAgencia = false;
    public todasLasSucursales = true;

    public total = 0;
    public mensaje = null;
    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public ltipoAportacion: SelectItem[] = [{ label: '...', value: null }];



    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TvisPremioCertificados', 'TVISPREMIOCERTIFICADOS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
        this.rqMantenimiento.csucursalregistro = this.appService.dtoServicios.mradicacion.csucursal;
        this.rqMantenimiento.nombresucursal = this.appService.dtoServicios.mradicacion.nsucursal;
        this.rqMantenimiento.cagenciaregistro = this.appService.dtoServicios.mradicacion.cagencia

        //this.registro.csucursaling = this.appService.dtoServicios.mradicacion.csucursal;
        //this.registro.cagenciaing = this.appService.dtoServicios.mradicacion.cagencia;
        //this.registro.mdatos.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal;
        //this.registro.mdatos.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
        const d = new Date();
        this.rqMantenimiento.finicio = d
        //d.setMonth(d.getMonth() - 1);
        const ffin = new Date();
        ffin.setFullYear(ffin.getFullYear() + 10);
        this.rqMantenimiento.ffin = ffin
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

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        if (resp.cod == 'OK') {

            if (typeof (resp.REPORTEPERMITIRAGENCIA) != "undefined") {
                let rolesAccionesAgencia = resp.REPORTEPERMITIRAGENCIA.texto != null ? resp.REPORTEPERMITIRAGENCIA.texto : "";
                let listaRolesPermitidosAgencia = rolesAccionesAgencia.split(",");
                listaRolesPermitidosAgencia.forEach(rol => {
                    if (rol == this.appService.crol) {
                        this.permitirAgencia = true;

                    }
                });
            }

            if (typeof (resp.REPORTEPERMITIRTODO) != "undefined") {
                let rolesAccionesTodo = resp.REPORTEPERMITIRTODO.texto != null ? resp.REPORTEPERMITIRTODO.texto : "";
                let listaRolesPermitidosTodo = rolesAccionesTodo.split(",");
                listaRolesPermitidosTodo.forEach(rol => {
                    if (rol == this.appService.crol) {
                        this.permitirTodo = true;

                    }
                });
            }
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        /*if (this.total <= 0) {
            this.mostrarMensajeError('EL MONTO DEBE SER MAYOR A CERO');
            return;
        }*/
        /*if (this.estaVacio(this.rqMantenimiento.documento)) {
            this.mostrarMensajeError('NÚMERO DE DOCUMENTO REQUERIDO');
            return;
        }*/
        /*if (this.estaVacio(this.rqMantenimiento.comentario) && this.estaVacio(this.mcampos.cconcepto)) {
            this.mostrarMensajeError('COMENTARIO O CONCEPTO REQUERIDO');
            return;
        }*/
        if (this.grabo) {
            this.mostrarMensajeError("CERTIFICADO YA GRABADO");
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento


        this.rqMantenimiento.finicio = Number.isInteger(this.rqMantenimiento.finicio) ? this.rqMantenimiento.finicio : this.fechaToInteger(this.rqMantenimiento.finicio)
        this.rqMantenimiento.ffin = Number.isInteger(this.rqMantenimiento.ffin) ? this.rqMantenimiento.ffin : this.fechaToInteger(this.rqMantenimiento.ffin)

        //this.rqMantenimiento.monto = this.total;
        //this.rqMantenimiento.montointersucursal = this.total;
        //this.rqMantenimiento.finicio = this.fechaactualinteger

        //  this.rqMantenimiento.ffin = this.fechaToInteger(this.rqMantenimiento.ffin)

        //this.rqMantenimiento.ffinconsole.log(this.rqMantenimiento.valorpremio)
        //this.buscarNombreSucursal(this.rqMantenimiento.csucursalregistro);
        this.crearDtoMantenimiento();
        /*if (this.controllavado) {
            this.rqMantenimiento.licitudfondos = this.licitudfondos;
        }*/
        super.grabar({ multiplecommit: false });
    }

    validaGrabar() {
        if (!super.validaFiltrosConsulta('LLENAR LOS CAMPOS REQUERIDOS')) {
            return;
        }
        return super.validaGrabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            this.mensaje = resp.cod;
        }
        /*if (!this.estaVacio(resp.controllavado) && resp.controllavado) {
            this.controllavado = resp.controllavado;
        }*/


    }

    /*public consultarDatosOperacion() {
        this.mcampos.npersona = null;
        this.mcampos.cpersona = null;
        this.mcampos.cmoneda = null;

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'OPERACIONVISTACAJA';
        rqConsulta.coperacion = this.mcampos.coperacionvista;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, {tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API})
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.mcampos.npersona = resp.OPERACION.n_persona;
                    this.mcampos.cpersona = resp.OPERACION.cpersona;
                    this.mcampos.identificacion = resp.OPERACION.identificacion;
                    this.mcampos.cmoneda = resp.OPERACION.cmoneda;

                    this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
                    this.rqMantenimiento.coperacion = this.mcampos.coperacionvista;
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }*/


    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.showDialog();
    }

    /*mostrarLovPersonasGestor(): void {
        this.lovPersonasGestor.showDialog();
    }*/

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.rqMantenimiento.cpersona = reg.registro.cpersona;
            this.rqMantenimiento.nombre = reg.registro.nombre;
            this.rqMantenimiento.identificacion = reg.registro.identificacion;


            //this.lovOperacionVista.mfiltros.cestatus = 'ACT';
            //this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
            //this.lovOperacionVista.consultar();
            //this.lovOperacionVista.showDialog();
            this.mostrarLovOperacionVista();

        }
    }

    fijarLovPersonasGestoraSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.rqMantenimiento.cpersonagestor = reg.registro.cpersona;
            this.rqMantenimiento.nombregestor = reg.registro.nombre;
            this.rqMantenimiento.identificaciongestor = reg.registro.identificacion;

            /*this.lovOperacionVista.mfiltros.cestatusgestora = 'ACT';
            this.lovOperacionVista.mfiltros.cpersonagestora = this.mcampos.cpersona;
            this.lovOperacionVista.consultar();
            this.lovOperacionVista.showDialog();*/

        }
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        //if (this.mcampos.cpersona === undefined) {
        //   this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
        //  return;
        //}
        //this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        //this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
        //this.lovOperacionVista.showDialog();
        if (this.estaVacio(this.rqMantenimiento.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return;
        }
        this.lovOperacionVistaCertificados.mcampos.cpersona = this.rqMantenimiento.cpersona;
        this.lovOperacionVistaCertificados.alias = 'LOVCUENTASCERTIFICADOSFIT';
        this.lovOperacionVistaCertificados.consultar();
        this.lovOperacionVistaCertificados.showDialog();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.rqMantenimiento.coperacion = reg.registro.ccuenta;
    }

    /**Muestra lov de personas */
    /*mostrarLovConcepto(): void {
        this.lovConcepto.showDialog();
    }*/

    /**Retorno de lov de personas. */
    /*fijarLovConceptoSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cconcepto = reg.registro.cconcepto;
            this.mcampos.nconcepto = reg.registro.nombre;
            this.mfiltros.cconcepto = reg.registro.cconcepto;
            this.rqConsulta.cconcepto = reg.registro.cconcepto;
            this.rqMantenimiento.cconcepto = reg.registro.cconcepto;
            this.consultar();
        }
    }*/

    /*public sumaTotal() {
        this.total = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !isNaN(item.monto)) {
                    this.total += parseFloat(item.monto);
                }
            }
        }
        this.total = parseFloat(this.total.toFixed(2));
    }*/

    public descargarReporte(): void {
        this.jasper.nombreReporteJasper = '5/actacertificado.jasper';
        this.jasper.nombreArchivo = 'REPORTE-CERTIFICADO-APORTACION-ACTA';

        this.jasper.parametros.cpersona = this.rqMantenimiento.cpersona + '|long';
        this.jasper.parametros.numerotransaccion = this.rqMantenimiento.numerotransaccion;
        this.jasper.parametros.numeroespecie = parseInt(this.rqMantenimiento.numespecie);

        this.jasper.generaReporteCore();


    }

    public descargarReporteCert(): void {
        this.jasper.nombreReporteJasper = '5/certificadoaportacion.jasper';
        this.jasper.nombreArchivo = 'REPORTE-CERTIFICADO-APORTACION-INVERSION';

        this.jasper.parametros.cpersona = this.rqMantenimiento.cpersona + '|long';
        this.jasper.parametros.numerotransaccion = this.rqMantenimiento.numerotransaccion;
        this.jasper.parametros.numeroespecie = parseInt(this.rqMantenimiento.numespecie);

        this.jasper.generaReporteCore();


    }

    /*descargarReporteLavado(): void {
        this.lavado.nombreReporteJasper = '5/licitud_fondos.jasper';
        this.lavado.nombreArchivo = 'LICITUD_FONDOS_' + this.mfiltros.coperacion;

        // Agregar parametros
        this.lavado.parametros.coperacion = this.mcampos.coperacionvista;
        this.lavado.parametros.cmoneda = this.mcampos.cmoneda;
        this.lavado.parametros.monto = this.rqMantenimiento.monto + '|number';
        this.lavado.parametros.mismodepositante = this.estaVacio(this.mcampos.mismodepositante) ? false : this.mcampos.mismodepositante;

        this.lavado.parametros.tipoidentificaciontitular = this.mcampos.tipoidentificacion;
        this.lavado.parametros.identificaciontitular = this.mcampos.identificacion;
        this.lavado.parametros.npersonatitular = this.mcampos.npersona;

        this.lavado.parametros.tipoidentificaciontercero = this.rqMantenimiento.tipoidentipersonatran;
        this.lavado.parametros.identificaciontercero = this.rqMantenimiento.identipersonatran;
        this.lavado.parametros.npersonatercero = this.rqMantenimiento.nombrepersonatran;

        this.lavado.generaReporteCore();
    }*/

    /*public refresaSucursal() {
        if (this.afectasucursaloperacion) {
            this.rqMantenimiento.csucursalregistro = null;
        } else {
            this.rqMantenimiento.csucursalregistro = this.lsucursales[0].value;
        }
    }*/




    /* buscarNombreSucursal(csucursalAux: number) {
         let encontrado = false
         if (this.lsucursales !== undefined) {
             if (this.lsucursales.length > 0) {
                 for (let i = 0; i < this.lsucursales.length; i++) {
                     const element = this.lsucursales[i];
                     if (csucursalAux !== undefined) {
                         if (element.value === csucursalAux) {
                             encontrado = true;
                             this.rqMantenimiento.nombresucursal = element.label;
                             break;
                         }
                     }
                 }
             }
         }
         if (!encontrado) {
             this.mostrarMensajeError('No se puede encontrar el nombre de la sucursal, intentelo nuevamente por favor.');
         }
     }*/

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenarSucursal, 'pk.csucursal', this.componentehijo, false);


        this.ejecutarConsultaCatalogos();
        this.llenarTipoAportacion();
    }

    public llenarSucursal(pLista: any, pListaResp, campopk, agregaRegistroVacio = false, componente = null): any {
        componente.llenaListaCatalogo(pLista, pListaResp, 'pk.csucursal', agregaRegistroVacio, componente);
    }

    llenarTipoAportacion() {
        this.ltipoAportacion = [];
        this.ltipoAportacion.push({ label: '...', value: null });
        this.ltipoAportacion.push({ label: 'BÁSICO', value: 'BASICO' });
        this.ltipoAportacion.push({ label: 'GOLD', value: 'GOLD' });
        this.ltipoAportacion.push({ label: 'PREMIUM', value: 'PREMIUM' });
    }

    seleccionarMonto(tipoAportacion: any) {
        if (tipoAportacion !== undefined) {
            switch (tipoAportacion) {
                case 'BASICO':
                    this.rqMantenimiento.monto = 500
                    break;

                case 'GOLD':
                    this.rqMantenimiento.monto = 1000
                    break;
                case 'PREMIUM':
                    this.rqMantenimiento.monto = 1500
                    break;
                default:
                    this.rqMantenimiento.monto = 0
                    break;
            }

        }
    }

    public sumaTotal() {
        this.rqMantenimiento.valorpremio = 0;
        this.rqMantenimiento.valorpremio = parseFloat(this.rqMantenimiento.valorpremioAux.toFixed(2));
    }

    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }

    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
            this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
            this.mcampos.npersona = reg.registro.mdatos.npersona;


            this.rqMantenimiento.cpersonagestor = reg.registro.mdatos.cpersona;
            this.rqMantenimiento.identificaciongestor = reg.registro.mdatos.identificacion;
            this.rqMantenimiento.nombregestor = reg.registro.mdatos.npersona;
            this.rqMantenimiento.cusuariogestor = reg.registro.mdatos.cusuario;
        }
    }


}
