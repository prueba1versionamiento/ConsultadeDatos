import {
    Component,
    OnInit,
    Output,
    EventEmitter,
    ViewChild,
} from "@angular/core";
import { Router } from "@angular/router";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { NgForm } from "@angular/forms";
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: "app-lov-operacion-gar",
    templateUrl: "operacionGar.html",
    standalone: true,
    imports: [SharedModule, AutofocusDirective]
})
export class LovOperacionGarComponent extends BaseComponent implements OnInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Output() eventoOperCartera = new EventEmitter();
    displayLov = false;

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "TgarOperacion",
            "LOVOPERACIONGAR",
            false,
            true
        );
        this.componentehijo = this;
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = "0";
    }

    consultar() {
        this.crearDtoConsulta();
        const consulta: Consulta = this.getConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(
            this.entityBean,
            "Y",
            "t.pk",
            this.mfiltros,
            this.mfiltrosesp,
            this.mfiltrosigual
        );
        consulta.addSubquery(
            "TgenMoneda",
            "nombre",
            "nmoneda",
            "i.pk = t.cmoneda"
        );
        consulta.addSubquery(
            "TgarEstatus",
            "nombre",
            "nestatus",
            "i.pk = t.cestatus"
        );
        consulta.addSubquery(
            "TgenProducto",
            "nombre",
            "nproducto",
            "i.pk.cmodulo = t.pk.cmodulo and i.pk.cproducto = t.pk.cproducto"
        );
        consulta.addSubquery(
            "TgenTipoProducto",
            "nombre",
            "ntipoproducto",
            "i.pk.cmodulo = t.pk.cmodulo and i.pk.cproducto = t.pk.cproducto and i.pk.ctipoproducto = t.pk.ctipoproducto"
        );
        consulta.addSubquery(
            "TgarTipoGarantia",
            "nombre",
            "ntipogarantia",
            "i.pk = t.ctipogarantia"
        );
        consulta.addSubquery(
            "TgarTipoBien",
            "nombre",
            "ntipobien",
            "i.pk.ctipogarantia = t.ctipogarantia and i.pk.ctipobien = t.ctipobien"
        );
        consulta.addSubquery(
            "TgarOperacionAvaluo",
            "valoravaluo",
            "valoravaluo",
            "i.pk = t.pk"
        );
        consulta.addSubquery(
            "TgarOperacionSaldo",
            "saldo",
            "saldogarantia",
            "i.pk = t.pk"
        );
        consulta.addSubquery(
            "TperPersonaDetalle",
            "nombre",
            "ntercerapersona",
            "i.pk.cpersona = t.ctercerapersona"
        );
        consulta.addSubquery(
            "TperPersonaDetalle",
            "pk.cpersona",
            "ctercerapersona",
            "i.pk.cpersona = t.ctercerapersona"
        );

        if (!this.estaVacio(this.mcampos.esvehivulo) && this.mcampos.esvehivulo) {
            consulta.addSubquery(
                "TgarOperacionVehiculo",
                "placa",
                "nplaca",
                "i.pk = t.pk"
            );

            consulta.addSubquery(
                "TgarOperacionVehiculo",
                "aniofabrica",
                "naniofabrica",
                "i.pk = t.pk"
            );

            consulta.addSubquery(
                "TgarOperacionVehiculo",
                "numerochasis",
                "nnumerochasis",
                "i.pk = t.pk"
            );

            consulta.addSubquery(
                "TgarOperacionVehiculo",
                "aniofabrica",
                "aniofabrica",
                "i.pk = t.pk"
            );


            consulta.addSubqueryPorSentencia('select p.nombre from TgarVehiculosMarca p where p.pk = (select a.cmarca from TgarOperacionVehiculo a where a.pk = t.pk)', 'nmarca')
            consulta.addSubqueryPorSentencia('select p.nombre from TgarTipoVehiculos p where p.pk = (select a.ctipovehiculo from TgarOperacionVehiculo a where a.pk = t.pk)', 'ntipovehiculo')
            consulta.addSubqueryPorSentencia('select p.nombre from TgarVehiculosModelo p where (p.pk, p.cmarca) = (select a.cmodelo, a.cmarca from TgarOperacionVehiculo a where a.pk = t.pk)', 'nmodelo')
            consulta.addSubqueryPorSentencia('select p.vidautil from TgarTipoVehiculos p where p.pk = (select a.ctipovehiculo from TgarOperacionVehiculo a where a.pk = t.pk)', 'nvidautil')
        }


        consulta.setCantidad(15);
        this.addConsulta(consulta);
        return consulta;
    }

    public getConsulta(): Consulta {
        const consulta = super.getConsulta(this.alias);
        consulta.addFiltroCondicion("pk", this.mfiltros.pk, "=");
        return consulta;
    }

    public postQuery(resp: any) {
        if (
            resp.LOVOPERACIONGAR.length == 0 &&
            this.mfiltrosesp.cestatus == "in ('VIG')"
        ) {
            this.mostrarMensajeError("NO TIENE GARANTÍAS EN ESTADO VIGENTE");
        }
        super.postQueryEntityBean(resp);
    }

    private fijarFiltrosConsulta() { }

    seleccionaRegistro(evento: any) {
        this.eventoOperCartera.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }
}
