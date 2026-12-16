import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';


import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { FirmantesComponent } from '../../firmantes/componentes/_firmantes.component';
import { CondicionGiroComponent } from '../../CondicionGiro/componentes/CondicionGiro.component';
import { PersonasRelacionComponent } from '../../personasRelacion/componentes/_personasRelacion.component';

import { CuentaComponent } from '../../cuenta/componentes/cuenta.component';
import { Productos } from '@cima/util/utilidad/Productos';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-mantenimiento-operacion',
    templateUrl: 'mantenimientoOperacion.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, FirmantesComponent, CuentaComponent, CondicionGiroComponent, PersonasRelacionComponent, JasperModule]
})
export class MantenimientoOperacionComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;


    @ViewChild(LovOperVistaComponent, { static: false })
    lovOperacion: LovOperVistaComponent;

    @ViewChild(CondicionGiroComponent, { static: true })
    condiciongiro: CondicionGiroComponent;

    @ViewChild(PersonasRelacionComponent, { static: true })
    personasrelacion: PersonasRelacionComponent;

    @ViewChild(FirmantesComponent, { static: true })
    firmantesComponent: FirmantesComponent;

    @ViewChild(CuentaComponent, { static: true })
    cuentaComponent: CuentaComponent;

    public lbloqueos = [];
    public lencaje = [];
    public lpromedios = [];
    public lpersonarel = [];
    public lpersonasfirmantes = [];
    public lcheques = [];
    public lcxccheques = [];
    public llibretas = [];
    public moperacion: any = {};
    public msaldos: any = {};
    public total = 0;
    public mostrarReporte = false;

    public escerticadoaportacion = false;


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'CONSULTAOPERACION', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
        const consultaFirmante = this.firmantesComponent.crearDtoConsulta();
        this.addConsultaPorAlias("TIPOFIRMANTES", consultaFirmante);
        this.consultarCatalogos();
        super.consultar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();


        const cCondGir = super.crearConsulta('TvisTipoInstruccionGiro', 'Y', 't.nombre', {}, {});
        this.addConsultaCatalogos('LISTACONDICIONGIRO', cCondGir, this.condiciongiro.ltipocondiciongiro, super.llenaListaCatalogo, 'pk');
        this.ejecutarConsultaCatalogos();
    }

    public crearDtoConsulta() {
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTAOPERACIONVISTA';
        this.rqConsulta.coperacion = this.mcampos.coperacionvista;
        this.rqConsulta.mesessaldopromedio = 5;

        this.addConsulta(consulta);


        return consulta;
    }

    validaFiltrosConsulta(): boolean {
        /*   if (this.estaVacio(this.mcampos.coperacionvista)) {
               this.mostrarMensajeError('OPERACIÓN REQUERIDA');
               return;
           }*/
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        if (resp.TIPOFIRMANTES != undefined) {
            // this.firmantesComponent.ltipofirma = resp.TIPOFIRMANTES;
            //this.firmantesComponent.fijarTipoFirma();
        }
        else {
            this.fijaRespOperacion(resp);
            this.cuentaComponent.postQuery(resp);
            if (resp.OPERACION != undefined) {
                let operacion = resp.OPERACION[0];
                if (operacion.mdatos != undefined && operacion.mdatos.esmayordeedad != undefined && operacion.mdatos.esmayordeedad) {
                    this.personasrelacion.esmayoredad = operacion.mdatos.esmayordeedad;
                }
                this.mcampos.cpersona = operacion.cpersona;
            }

            if (resp.LISTACONDICIONGIRO !== undefined)
                this.llenaListaCatalogo(this.condiciongiro.ltipocondiciongiro, resp.LISTACONDICIONGIRO, 'pk');
            this.condiciongiro.postQuery(resp);
            this.personasrelacion.postQuery(resp);
            this.personasrelacion.mcampos.cpersona = this.mcampos.cpersona;
            this.personasrelacion.mcampos.coperacionvista = this.mcampos.coperacionvista;
            this.personasrelacion.mcampos.coperacion = this.mcampos.coperacionvista;
            this.firmantesComponent.mcampos.cpersona = this.mcampos.cpersona;
            this.firmantesComponent.mcampos.coperacionvista = this.mcampos.coperacionvista;
            this.firmantesComponent.mcampos.coperacion = this.mcampos.coperacionvista;
            this.completarSaldos(resp);
            this.lbloqueos = resp.BLOQUEOS;
            this.lencaje = resp.ENCAJE;
            this.lpromedios = resp.PROMEDIOS;
            this.lpersonarel = resp.RELACIONADOS;
            this.lpersonasfirmantes = resp.FIRMANTES;
            this.firmantesComponent.lregistros = this.lpersonasfirmantes;
            this.lcheques = resp.CHEQUES;
            this.lcxccheques = resp.CXCCHEQUES;
            this.llibretas = resp.LLIBRETAS;
            if (!this.estaVacio(this.llibretas)) {
                //this.llibretas = this.llibretas.sort((a, b) => b.mensaje - a.mensaje);
                this.llibretas.sort((a, b) => b.mensaje > a.mensaje ? 1 : -1);
            }
            this.sumar();
        }

    }

    private fijaRespOperacion(resp: any) {
        const tvo = resp.OPERACION[0];
        this.registro = tvo;
        this.moperacion.cpersona = tvo.cpersona;
        this.moperacion.n_persona = tvo.mdatos.n_persona;
        this.moperacion.n_moneda = tvo.mdatos.n_moneda;
        this.moperacion.n_producto = tvo.mdatos.n_producto;
        this.moperacion.n_tipoproducto = tvo.mdatos.n_tipoproducto;
        this.moperacion.n_ejecutivo = tvo.mdatos.n_ejecutivo;
        this.moperacion.n_estatus = tvo.mdatos.n_estatus;
        this.moperacion.n_sucursal = tvo.mdatos.n_sucursal;
        this.moperacion.n_oficina = tvo.mdatos.n_oficina;
        this.moperacion.n_frecuenciacorte = tvo.mdatos.n_frecuenciacorte;
        this.moperacion.n_frecuenciacapi = tvo.mdatos.n_frecuenciacapi;
        this.moperacion.diacorte = tvo.mdatos.diacorte;

        this.firmantesComponent.coperacion = tvo.pk;
        this.firmantesComponent.tipoidentificacion = tvo.mdatos.tipoidentificacion;
        if (this.firmantesComponent.tipoidentificacion == "R") {
            this.firmantesComponent.mostrarReporte = true;
            this.personasrelacion.tipopersona = "J";
            this.firmantesComponent.tipopersona = "J"
        }
        else {
            this.firmantesComponent.mostrarReporte = true;
            this.personasrelacion.tipopersona = "N";
            this.firmantesComponent.tipopersona = "N"
        }

        if (this.registro.ctipoproducto == Productos.CERTIFICADOS_DE_APORTACION.cTipoProducto && this.registro.cproducto == Productos.CERTIFICADOS_DE_APORTACION.cProducto) {
            this.escerticadoaportacion = true;
        }

    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    private completarSaldos(resp: any) {
        this.msaldos = resp.SALDOS[0];

        this.msaldos.contable = resp.contable;
        this.msaldos.disponible = resp.disponible;
        this.msaldos.promedio = resp.promedio;
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.mcampos != undefined && this.mcampos.coperacionvista != undefined) {
            if (!this.grabo) {
                /* if (!this.firmantesComponent.validarFirmates(this.solicitudComponente.mcampos.cpersona, this.condicionGiroComponent.registro.ctipoinstruccion)) {
                     return;
                   }*/
                if (this.registro.ctipoproducto == Productos.CERTIFICADOS_DE_APORTACION.cTipoProducto && this.registro.cproducto == Productos.CERTIFICADOS_DE_APORTACION.cProducto) {

                    super.addMantenimientoPorAlias(this.cuentaComponent.alias, this.cuentaComponent.getMantenimiento(2));

                } else {
                    if (!this.firmantesComponent.validarFirmates(this.mcampos.cpersona, this.condiciongiro.registro.ctipoinstruccion, this.personasrelacion.esmayoredad, this.personasrelacion.obtenerTutores())) {
                        return;
                    }
                    super.addMantenimientoPorAlias(this.firmantesComponent.alias, this.firmantesComponent.getMantenimiento(1));
                    super.addMantenimientoPorAlias(this.cuentaComponent.alias, this.cuentaComponent.getMantenimiento(2));
                    super.addMantenimientoPorAlias(this.condiciongiro.alias, this.condiciongiro.getMantenimiento(3));
                    super.addMantenimientoPorAlias(this.personasrelacion.alias, this.personasrelacion.getMantenimiento(4));
                }

                super.grabar();
            } else {
                this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
            }
        }
        else {
            this.mostrarMensajeError("OPERACIÓN REQUERIDA");
        }
    }

    validaGrabar() {
        return this.cuentaComponent.validaGrabar();
    }

    public postCommit(resp: any) {
        console.log(resp);
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
        this.mcampos.nombre = resp.OPERACION.n_persona;
        this.mcampos.cpersona = resp.OPERACION.cpersona;
        this.mcampos.identificacion = resp.OPERACION.identificacion;
        this.mcampos.cmoneda = resp.OPERACION.cmoneda;
        this.mcampos.ntipoprod = resp.OPERACION.ntipoprod;

        this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        let registro = {
            registro: {
                cpersona: resp.OPERACION.cpersona,
                tp: (resp.OPERACION.tipoidentificacion == "R" ? "R" : "N"),
                nombre: resp.OPERACION.n_persona
            }
        }

        this.firmantesComponent.crearFirmaTitular(registro);
        this.consultar();
    }

    /**Muestra lov de operaciones */
    mostrarLovOperacionVista(): void {
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operaciones. */
    fijarLovOperacionVistaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cmoneda = reg.registro.cmoneda;
            this.mcampos.coperacionvista = reg.registro.coperacion;
            this.mcampos.nmoneda = reg.registro.moneda;
            this.mcampos.ntipoprod = reg.registro.producto + ' - ' + reg.registro.tipoproducto;
            reg.registro.cpersona = reg.registro.mcampos.cpersona
            reg.registro.tp = reg.registro.mcampos.tipoidentificacion == "R" ? "R" : "N";
            this.firmantesComponent.crearFirmaTitular(reg);
            this.consultar();
        }
    }

    public sumar() {
        this.total = 0;
        for (const i in this.lcheques) {
            if (this.lcheques.hasOwnProperty(i)) {
                const item = this.lcheques[i];
                if (!this.estaVacio(item.valorcheque) && !isNaN(item.valorcheque)) {
                    this.total += parseFloat(item.valorcheque);
                }
            }
        }
        this.total = parseFloat(this.total.toFixed(2));

    }



}
