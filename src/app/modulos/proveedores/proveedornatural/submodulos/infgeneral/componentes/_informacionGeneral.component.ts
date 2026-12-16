import { PersonaDetalleComponent } from './_personaDetalle.component';
import { AdquisicionProveedorComponent } from './_adquisicionProveedor.component';
import { Component, OnInit, AfterViewInit, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovActividadEconomicaComponent } from '@cima/modulos/generales/lov/actividadeconomica/componentes/lov.actividadEconomica.component';

@Component({
  selector: 'app-informacion-general-proveedor',
  templateUrl: '_informacionGeneral.html',
  standalone: true,
  imports: [SharedModule, LovActividadEconomicaComponent],
})
export class InformacionGeneralComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(AccionesEditarComponent, { static: false })
  accionesEditar: AccionesEditarComponent;

  @Input()
  natural: BaseComponent;

  @Input()
  detalle: PersonaDetalleComponent;

  @Input()
  adquisicion: AdquisicionProveedorComponent;

  public ldecisioncalificacion: SelectItem[] = [{ label: '...', value: null }];

  // true en creacion, se actualiza luego de la consulta en el componente creacionNatrales.component
  public mostrareditar = false;

  public mostrarDialogoReporte = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INFORMACIONGENERAL', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
    this.mcampos.fmaxima = this.fechaactual;
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    // No existe para el padre
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  public selectRegistro(registro: any) {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    // No existe para el padre
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const consultactiporetiro = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 9455 }, {});
    this.addConsultaCatalogos('TIPODECISIONCALIFICACION', consultactiporetiro, this.ldecisioncalificacion, super.llenaListaCatalogo, 'pk.cdetalle');
    this.ejecutarConsultaCatalogos();
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    // No existe para el padre
  }

  public postCommit(resp: any) {
  }

}
