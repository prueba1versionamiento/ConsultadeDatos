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
import { SelectItem } from "primeng/api";
import { SharedModule } from "@cima/util/shared/shared.module";

@Component({
    selector: "app-lov-gastosdiferidos",
    templateUrl: "lov.gastosdiferidos.html",
    standalone: true,
    imports: [SharedModule]
})
export class LovGastosDiferidosComponent extends BaseComponent implements OnInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Output() eventoLov = new EventEmitter();

    displayLov = false;

    public lsucursales: SelectItem[] = [{ label: "...", value: null }];

    public lagencias: SelectItem[] = [{ label: "...", value: null }];

    public lagenciastotal: SelectItem[] = [{ label: "...", value: null }];

    public lareas: SelectItem[] = [{ label: "...", value: null }];

    public ltipoproducto: SelectItem[] = [{ label: "...", value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, "TgadOperacion", "LOVACTIVOOPERACION", false, false);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = "0";

        this.consultarCatalogos();
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();

        this.rqConsulta.mdatos.CODIGOCONSULTA = "LOVGASTOSDIFERIDOS";
        const consulta = super.crearConsulta(this.entityBean, "Y", "", this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.setCantidad(20);
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.rqConsulta.ctipoproducto = this.mcampos.pk_ctipoproducto;
    }

    public getConsulta(): Consulta {
        const consulta = super.getConsulta(this.alias);
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    seleccionaRegistro(evento: any) {
        this.eventoLov.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta("TgenSucursal", "Y", "t.nombre", {}, {});
        consultaSucursal.cantidad = 1000;
        this.addConsultaCatalogos("SUCURSAL", consultaSucursal, this.lsucursales, super.llenaListaCatalogo, "pk.csucursal");

        const consultaAgencia = super.crearConsulta("TgenAgencia", "Y", "t.nombre", {}, {});
        consultaAgencia.cantidad = 1000;
        this.addConsultaCatalogos("AGENCIA", consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo);

        const consultaArea = super.crearConsulta("TgenArea", "Y", "t.nombre", {}, {}, { activo: true });
        consultaArea.cantidad = 1000;
        this.addConsultaCatalogos("AREA", consultaArea, this.lareas, super.llenaListaCatalogo, "pk.carea");

        const consultaTipo = super.crearConsulta("TgenTipoProducto", "Y", "t.nombre", { pk_cmodulo: 13, nivel: 2 }, {});
        consultaTipo.cantidad = 1000;
        this.addConsultaCatalogos("TIPOPRODUCTO", consultaTipo, this.ltipoproducto, super.llenaListaCatalogo, "pk.ctipoproducto");

        this.ejecutarConsultaCatalogos();
    }
}
