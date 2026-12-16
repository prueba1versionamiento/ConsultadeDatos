import { SelectItem } from 'primeng/api';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-consulta-operacion',
    templateUrl: 'consultaOperacion.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent]
})
export class ConsultaOperacionComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;


    @ViewChild(LovOperVistaComponent, { static: false })
    lovOperacion: LovOperVistaComponent;

    public lbloqueos = [];
    public lencaje = [];
    public lpromedios = [];
    public lpersonarel = [];
    public lpersonasfirmantes = [];
    public condicionesgiro: any = {};
    public lcheques = [];
    public lcxccheques = [];
    public llibretas = [];
    public moperacion: any = {};
    public msaldos: any = {};
    public total = 0;
    public ltipocondiciongiro: SelectItem[] = [{ label: '...', value: null }];


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'CONSULTAOPERACION', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);

        this.consultarCatalogos();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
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
        if (this.estaVacio(this.mcampos.coperacionvista)) {
            this.mostrarMensajeError('OPERACIÓN REQUERIDA');
            return;
        }
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.fijaRespOperacion(resp);
        this.completarSaldos(resp);
        this.lbloqueos = resp.BLOQUEOS;
        this.lencaje = resp.ENCAJE;
        this.lpromedios = resp.PROMEDIOS;
        this.lpersonarel = resp.RELACIONADOS;
        this.lpersonasfirmantes = resp.FIRMANTES;
        this.condicionesgiro = resp.CONDICIONGIRO ? (resp.CONDICIONGIRO[0] ? resp.CONDICIONGIRO[0] : {}) : {};
        this.lcheques = resp.CHEQUES;
        this.lcxccheques = resp.CXCCHEQUES;
        this.llibretas = resp.LLIBRETAS;
        if (!this.estaVacio(this.llibretas)) {
            //this.llibretas = this.llibretas.sort((a, b) => b.mensaje - a.mensaje);
            this.llibretas.sort((a, b) => b.mensaje > a.mensaje ? 1 : -1);
        }

        this.sumar();
    }

    private fijaRespOperacion(resp: any) {
        const tvo = resp.OPERACION[0];
        this.registro = tvo;
        this.moperacion.cpersona = tvo.cpersona;
        this.moperacion.n_persona = tvo.mdatos.n_persona;
        this.moperacion.n_moneda = tvo.mdatos.n_moneda;
        this.moperacion.n_producto = tvo.mdatos.n_producto;
        this.moperacion.n_tipoproducto = tvo.mdatos.n_tipoproducto;
        this.moperacion.n_ejecutivo = tvo.cusuarioapertura;
        this.moperacion.n_estatus = tvo.mdatos.n_estatus;
        this.moperacion.n_sucursal = tvo.mdatos.n_sucursal;
        this.moperacion.n_oficina = tvo.mdatos.n_oficina;
        this.moperacion.n_frecuenciacorte = tvo.mdatos.n_frecuenciacorte;
        this.moperacion.n_frecuenciacapi = tvo.mdatos.n_frecuenciacapi;
        this.moperacion.diacorte = tvo.mdatos.diacorte;
        this.moperacion.fapertura = tvo.fapertura;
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

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const cCondGir = super.crearConsulta('TvisTipoInstruccionGiro', 'Y', 't.nombre', {}, {});
        this.addConsultaCatalogos('CONDICIONGIRO', cCondGir, this.ltipocondiciongiro, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }
}
