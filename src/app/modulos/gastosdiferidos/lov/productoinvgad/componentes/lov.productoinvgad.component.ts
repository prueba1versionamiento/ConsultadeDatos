import { SelectItem } from 'primeng/api';
import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ListamultipleComponent } from '@cima/util/componentes/listamultiple/componentes/listamultiple.component';
@Component({
    selector: 'app-lov-producto-inv-gad',
    templateUrl: 'lov.productoinvgad.html',
    standalone: true,
    imports: [SharedModule, ListamultipleComponent]
})
export class LovProductoInvGadComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;


    @Output() eventoLov = new EventEmitter();

    displayLov = false;

    /**
     * Prodcuto es compra o venta
     * C -> Es compra
     * V -> Es venta
     * T -> Todos
     */
    @Input()
    escompra = '';

    public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];
    public ltipoproductotodos: SelectItem[] = [];

    constructor(router: Router, appService: AppService, public alertService: AlertService) {
        super(router, appService, 'TinvOperacion', 'LOVPRODUCTO', false, false);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = '0';

        this.consultarCatalogos();
    }

    consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'LOVPRODUCTO';
        if (this.estaVacio(this.escompra)) {
            this.mostrarMensajeError('ES COMPRA O VENTA REQUERIDO');
            return;
        }
        // Fijar filtro escompra
        if (this.escompra == 'C') {
            delete this.mfiltros.permitecompra;
            delete this.mfiltros.permiteventa
            this.mfiltros.permitecompra = true;
            this.mfiltros.esgastosdiferidos = true;
        }
        // Fijar filtro esventa
        if (this.escompra == 'V') {
            delete this.mfiltros.permiteventa
            delete this.mfiltros.permitecompra;
            this.mfiltros.permiteventa = true;
        }
        // Fijar filtros escompra y es venta
        if (this.escompra == 'T') {
            this.mfiltros.permitecompra = true;
            this.mfiltros.permiteventa = true;
        }

        // validar que el campo ctipo impuesto este lleno
        this.crearDtoConsulta();
        const consulta: Consulta = this.getConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.cproducto, t.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        // consulta.addSubquery('TgenModulo', 'nombre', 'ntipoproducto', 'i.pk = t.cmodulo')
        consulta.setCantidad(15);
        this.addConsulta(consulta);
        return consulta;
    }

    public getConsulta(): Consulta {
        const consulta = super.getConsulta(this.alias);
        return consulta;
    }

    public postQuery(resp: any) {
        this.lregistros = resp.LOVPRODUCTO;
        super.postQueryEntityBean(resp);

    }


    grabar(): void {
        this.lmantenimiento = [];
        super.grabar();
    }

    public postCommit(resp: any) {
        this.enproceso = false;
        this.consultar();
    }

    public seleccionaRegistro(evento) {
        this.eventoLov.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
        delete this.mfiltros.ctipoimpuesto;
    }

    public ejecutarCons(event) {
        this.consultar();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();
        const consTipoProducto = super.crearConsulta('TgenProducto', 'Y', 't.nombre', { pk_cmodulo: 46 }, null, null);
        consTipoProducto.cantidad = 40;
        this.addConsultaCatalogos('TIPOPRODUCTO', consTipoProducto, this.ltipoproducto, super.llenaListaCatalogo, 'pk');
        this.ejecutarConsultaCatalogos();
    }

    // Fijar filtros para consulta de producto
    fijarfiltrosProductos(event: any): void {
        if (!this.estaVacio(event.value)) {
            this.mfiltrosigual.cmodulo = event.value.cmodulo;
            this.mfiltrosigual.cproducto = event.value.cproducto;
            this.consultar();
        } else {
            delete this.mfiltrosigual.cmodulo;
            delete this.mfiltrosigual.cproducto;
            this.consultar();
        }
    }
}
