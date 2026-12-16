import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
	selector: 'app-rep-depreciacion',
	templateUrl: 'repDepreciacion.html',
	standalone: true,
	imports: [SharedModule, JasperModule],
})
export class RepDepreciacionComponent extends BaseComponent implements OnInit, AfterViewInit {

	@ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

	@ViewChild(JasperComponent, { static: false })
	public jasper: JasperComponent;

	public lmeses: SelectItem[] = [{ label: '...', value: null }];

	public lsucursales: SelectItem[] = [{ label: 'TODOS', value: -1 }];

	constructor(router: Router, appService: AppService) {
		super(router, appService, 'Abstract', 'REPDEPRECIACION', false, false);
		this.componentehijo = this;
	}

	ngOnInit() {
		super.init(this.formFiltros);
		this.mcampos.anio = this.anioactual;
		this.mcampos.csucursalactivo = -1;
		this.mcampos.tipo = 1; // para reportes de 1 venta, 2 baja, 3 donacion
	}

	ngAfterViewInit() {
		this.consultarCatalogos();
	}

	crearNuevo() {
	}

	actualizar() {
	}

	eliminar() {
	}

	cancelar() {
	}

	consultar() {
	}

	validaFiltrosConsulta(): boolean {
		return true;
	}

	public postQuery(resp: any) {
	}

	grabar(): void {
	}

	public postCommit(resp: any) {
	}

	descargarReporte(): void {
		this.jasper.nombreReporteJasper = '13/depreciacionactivos.jasper';
		this.jasper.nombreArchivo = 'DEPRECIACION_ACTIVOS_' + this.getNombreReporte();

		this.llenarParametros();
		this.jasper.parametros.csucursalactivo = this.mcampos.csucursalactivo;

		this.jasper.generaReporteCore();
	}

	descargarReporteAuxiliar(): void {
		this.jasper.nombreReporteJasper = '13/auxiliaractivos.jasper';
		this.jasper.nombreArchivo = 'AUXILIAR_ACTIVOS_' + this.getNombreReporte();
		this.llenarParametros();

		this.jasper.generaReporteCore();
	}

	private llenarParametros() {
		const fdepreciaciondiaini: any = Number(this.mcampos.anio + '' + this.mcampos.cmes + '01');
		// obtiene ultimo dia del mes.
		let fcorte: any = new Date(this.mcampos.anio, parseInt(this.mcampos.cmes, 10), 0).getDate();
		fcorte = Number(this.mcampos.anio + '' + this.mcampos.cmes + fcorte);

		// sirve para filtrar la depreciacion mensual.
		this.jasper.parametros.fdepreciaciondiaini = fdepreciaciondiaini;
		this.jasper.parametros.fcorte = fcorte;
	}

	descargarReporteGenerico(): void {
		if (this.tran === 42) {
			this.jasper.nombreReporteJasper = '13/ventas.jasper';
			this.jasper.nombreArchivo = 'VENTA_ACTIVOS';
		}
		if (this.tran === 43) {
			this.jasper.nombreReporteJasper = '13/baja.jasper';
			this.jasper.nombreArchivo = 'BAJA_ACTIVOS';
		}
		if (this.tran === 44) {
			this.jasper.nombreReporteJasper = '13/donacion.jasper';
			this.jasper.nombreArchivo = 'DONACION_ACTIVOS';
		}
		this.jasper.parametros.fdesde = super.fechaToInteger(this.mcampos.fdesde);
		this.jasper.parametros.fhasta = super.fechaToInteger(this.mcampos.fhasta);

		this.jasper.generaReporteCore();
	}

	consultarCatalogos(): any {
		this.encerarConsultaCatalogos();

		const mfiltrosMeses: any = { pk_ccatalogo: 4 };
		const consMeses = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, null, mfiltrosMeses);
		consMeses.cantidad = 20;
		this.addConsultaCatalogos('MESES', consMeses, this.lmeses, super.llenaListaCatalogo, 'pk.cdetalle');

		const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
		consultaSucursal.cantidad = 1000;
		this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

		this.ejecutarConsultaCatalogos();
	}

	postQueryCatalogos(resp) {
		this.mcampos.cmes = String(this.mesactual).padStart(2, '0');
	}

	private getNombreReporte() {
		let nom = '';
		for (const i in this.lmeses) {
			if (this.lmeses.hasOwnProperty(i)) {
				const reg: any = this.lmeses[i];
				if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value === this.mcampos.cmes) {
					nom = reg.label;
				}
			}
		}
		nom = nom + '_' + this.mcampos.anio;
		return nom;
	}
}
